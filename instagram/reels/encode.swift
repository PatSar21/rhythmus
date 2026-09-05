// PNG-Folge -> H.264-MP4 mit stiller Tonspur, ueber AVFoundation.
// Auf diesem Mac ist kein ffmpeg installiert; Xcode bringt aber alles mit.
//
// Wichtig: AVAssetWriter will nicht abgefragt, sondern bedient werden.
// Eine Schleife auf `isReadyForMoreMediaData` blockiert nach wenigen Bildern
// dauerhaft -- der vorgesehene Weg ist requestMediaDataWhenReady(on:).
//
// Die Tonspur ist absichtlich stumm: Musik legst du in Instagram drueber,
// aber ganz ohne Audiospur zickt der Upload gelegentlich.
import AVFoundation
import CoreGraphics
import Foundation
import ImageIO

let args = CommandLine.arguments
guard args.count >= 4 else {
    FileHandle.standardError.write("Aufruf: encode <frames-ordner> <ziel.mp4> <fps>\n".data(using: .utf8)!)
    exit(2)
}
let frameDir = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])
let fps = Int32(args[3]) ?? 30

func log(_ s: String) {
    FileHandle.standardError.write((s + "\n").data(using: .utf8)!)
}

let files = try FileManager.default
    .contentsOfDirectory(at: frameDir, includingPropertiesForKeys: nil)
    .filter { $0.pathExtension.lowercased() == "png" }
    .sorted { $0.lastPathComponent < $1.lastPathComponent }
guard !files.isEmpty else { fatalError("Keine Frames gefunden") }

guard let src0 = CGImageSourceCreateWithURL(files[0] as CFURL, nil),
      let img0 = CGImageSourceCreateImageAtIndex(src0, 0, nil) else {
    fatalError("Erster Frame nicht lesbar")
}
let W = img0.width, H = img0.height
try? FileManager.default.removeItem(at: outURL)

let writer = try AVAssetWriter(outputURL: outURL, fileType: .mp4)

let video = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: W, AVVideoHeightKey: H,
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 12_000_000,
        AVVideoMaxKeyFrameIntervalKey: Int(fps) * 2,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
    ],
    AVVideoColorPropertiesKey: [
        AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
        AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
        AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2,
    ],
])
video.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(
    assetWriterInput: video,
    sourcePixelBufferAttributes: [
        kCVPixelBufferPixelFormatTypeKey as String: Int(kCVPixelFormatType_32BGRA),
        kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H,
    ])
writer.add(video)

let sampleRate = 44100.0
let audio = AVAssetWriterInput(mediaType: .audio, outputSettings: [
    AVFormatIDKey: kAudioFormatMPEG4AAC,
    AVSampleRateKey: sampleRate,
    AVNumberOfChannelsKey: 1,
    AVEncoderBitRateKey: 64000,
])
audio.expectsMediaDataInRealTime = false
writer.add(audio)

guard writer.startWriting() else {
    log("startWriting fehlgeschlagen: \(writer.error?.localizedDescription ?? "?")")
    exit(1)
}
writer.startSession(atSourceTime: .zero)

let space = CGColorSpaceCreateDeviceRGB()

func pixelBuffer(from url: URL) -> CVPixelBuffer? {
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
          let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else { return nil }
    var pb: CVPixelBuffer?
    if let pool = adaptor.pixelBufferPool {
        CVPixelBufferPoolCreatePixelBuffer(kCFAllocatorDefault, pool, &pb)
    } else {
        CVPixelBufferCreate(kCFAllocatorDefault, W, H, kCVPixelFormatType_32BGRA, [
            kCVPixelBufferCGImageCompatibilityKey: true,
        ] as CFDictionary, &pb)
    }
    guard let buf = pb else { return nil }
    CVPixelBufferLockBaseAddress(buf, [])
    defer { CVPixelBufferUnlockBaseAddress(buf, []) }
    guard let ctx = CGContext(data: CVPixelBufferGetBaseAddress(buf), width: W, height: H,
                              bitsPerComponent: 8,
                              bytesPerRow: CVPixelBufferGetBytesPerRow(buf), space: space,
                              bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue
                                  | CGBitmapInfo.byteOrder32Little.rawValue) else { return nil }
    ctx.draw(img, in: CGRect(x: 0, y: 0, width: W, height: H))
    return buf
}

var audioFormat: CMAudioFormatDescription?
var asbd = AudioStreamBasicDescription(
    mSampleRate: sampleRate, mFormatID: kAudioFormatLinearPCM,
    mFormatFlags: kAudioFormatFlagIsSignedInteger | kAudioFormatFlagIsPacked,
    mBytesPerPacket: 2, mFramesPerPacket: 1, mBytesPerFrame: 2,
    mChannelsPerFrame: 1, mBitsPerChannel: 16, mReserved: 0)
CMAudioFormatDescriptionCreate(allocator: kCFAllocatorDefault, asbd: &asbd,
    layoutSize: 0, layout: nil, magicCookieSize: 0, magicCookie: nil,
    extensions: nil, formatDescriptionOut: &audioFormat)

func silence(samples n: Int, at offset: Int) -> CMSampleBuffer? {
    let bytes = n * 2
    var block: CMBlockBuffer?
    guard CMBlockBufferCreateWithMemoryBlock(allocator: kCFAllocatorDefault, memoryBlock: nil,
            blockLength: bytes, blockAllocator: kCFAllocatorDefault, customBlockSource: nil,
            offsetToData: 0, dataLength: bytes, flags: 0,
            blockBufferOut: &block) == noErr, let block else { return nil }
    CMBlockBufferFillDataBytes(with: 0, blockBuffer: block, offsetIntoDestination: 0,
                               dataLength: bytes)
    var sb: CMSampleBuffer?
    CMAudioSampleBufferCreateReadyWithPacketDescriptions(allocator: kCFAllocatorDefault,
        dataBuffer: block, formatDescription: audioFormat!, sampleCount: CMItemCount(n),
        presentationTimeStamp: CMTime(value: CMTimeValue(offset), timescale: Int32(sampleRate)),
        packetDescriptions: nil, sampleBufferOut: &sb)
    return sb
}

// Beide Spuren werden im Pull-Modell bedient; der Hauptthread wartet nur.
let videoDone = DispatchSemaphore(value: 0)
let audioDone = DispatchSemaphore(value: 0)
var vi = 0
var ai = 0
let totalSamples = Int(Double(files.count) / Double(fps) * sampleRate)
let chunk = 1024

video.requestMediaDataWhenReady(on: DispatchQueue(label: "reel.video")) {
    while video.isReadyForMoreMediaData {
        if vi >= files.count {
            video.markAsFinished(); log("  Bildspur fertig"); videoDone.signal(); return
        }
        if let buf = pixelBuffer(from: files[vi]) {
            adaptor.append(buf, withPresentationTime: CMTime(value: CMTimeValue(vi),
                                                            timescale: fps))
        }
        if vi % 120 == 0 { log("  Bild \(vi)/\(files.count)") }
        vi += 1
    }
}

audio.requestMediaDataWhenReady(on: DispatchQueue(label: "reel.audio")) {
    while audio.isReadyForMoreMediaData {
        if ai >= totalSamples {
            audio.markAsFinished(); log("  Tonspur fertig"); audioDone.signal(); return
        }
        let n = min(chunk, totalSamples - ai)
        if let sb = silence(samples: n, at: ai) { audio.append(sb) }
        ai += n
    }
}

videoDone.wait()
audioDone.wait()

let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()

if writer.status == .completed {
    let size = (try? FileManager.default.attributesOfItem(atPath: outURL.path)[.size]) as? Int ?? 0
    print(String(format: "  %@  %dx%d  %.1f s  %.1f MB", outURL.lastPathComponent, W, H,
                 Double(files.count) / Double(fps), Double(size) / 1_048_576))
} else {
    log("Fehler: \(writer.error?.localizedDescription ?? "unbekannt")")
    exit(1)
}
