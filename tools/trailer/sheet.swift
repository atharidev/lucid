// sheet out.jpg columns width files...
import AppKit
let a = CommandLine.arguments, cols = Int(a[2])!, w = Int(a[3])!, f = Array(a[4...]), h = w * 9 / 16, rows = (f.count + cols - 1) / cols
let r = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: cols * w, pixelsHigh: rows * h, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: r); NSGraphicsContext.current!.imageInterpolation = .high
for (i, p) in f.enumerated() { let x = i % cols * w, y = (rows - 1 - i / cols) * h; NSImage(contentsOfFile: p)?.draw(in: NSRect(x: x, y: y, width: w, height: h)); (p.split(separator: "/").suffix(2).joined(separator: " ") as NSString).draw(at: NSPoint(x: x + 6, y: y + h - 22), withAttributes: [.font: NSFont.boldSystemFont(ofSize: 15), .foregroundColor: NSColor.white, .strokeColor: NSColor.black, .strokeWidth: -3]) }
try! r.representation(using: .jpeg, properties: [.compressionFactor: 0.85])!.write(to: URL(fileURLWithPath: a[1]))
