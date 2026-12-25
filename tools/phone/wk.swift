// the real Safari engine at a phone's size. wk <url> <w> <h> : reads lines "js ..." "wait s" "mem name" "shot file" "go url" from stdin
import Cocoa
import WebKit
let a = CommandLine.arguments, W = Double(a[2])!, H = Double(a[3])!
class D: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
  func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { print("PAGE", m.body) }
  func webViewWebContentProcessDidTerminate(_ w: WKWebView) { print("WEB PROCESS DIED") }
  func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { print("FAIL", e.localizedDescription) }
}
setbuf(stdout, nil)
let app = NSApplication.shared; app.setActivationPolicy(.accessory)
let cf = WKWebViewConfiguration(); cf.websiteDataStore = .nonPersistent(); cf.mediaTypesRequiringUserActionForPlayback = ProcessInfo.processInfo.environment["GESTURE"] != nil ? .all : []
let d = D(); cf.userContentController.add(d, name: "t")
let lite = "for(const [k,v] of [['maxTouchPoints',5],['platform','iPhone']])Object.defineProperty(navigator,k,{get:()=>v});Object.defineProperty(window,'devicePixelRatio',{get:()=>3});"
let hook = "addEventListener('error',e=>webkit.messageHandlers.t.postMessage('ERR '+(e.message||'')+' '+(e.filename||'').slice(-30)+':'+e.lineno));addEventListener('unhandledrejection',e=>webkit.messageHandlers.t.postMessage('REJ '+(e.reason&&e.reason.stack||e.reason)));for(const k of ['error','warn']){const o=console[k];console[k]=(...x)=>{webkit.messageHandlers.t.postMessage(k+': '+x.map(String).join(' ').slice(0,900));o.apply(console,x)}};"
cf.userContentController.addUserScript(WKUserScript(source: hook + (a.count > 4 && a[4] == "desk" ? "" : lite), injectionTime: .atDocumentStart, forMainFrameOnly: true))
if let f = ProcessInfo.processInfo.environment["INIT"], let t = try? String(contentsOfFile: f, encoding: .utf8) { cf.userContentController.addUserScript(WKUserScript(source: t, injectionTime: .atDocumentStart, forMainFrameOnly: true)) }
let w = WKWebView(frame: NSRect(x: 0, y: 0, width: W, height: H), configuration: cf); w.navigationDelegate = d
if !(a.count > 4 && a[4] == "desk") { w.customUserAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1" }
let s = Selector(("_setWindowOcclusionDetectionEnabled:")); if w.responds(to: s) { typealias F = @convention(c) (AnyObject, Selector, Bool) -> Void; unsafeBitCast(w.method(for: s), to: F.self)(w, s, false) }
let win = NSWindow(contentRect: NSRect(x: 40, y: 40, width: W, height: H), styleMask: [.borderless], backing: .buffered, defer: false); win.contentView = w; win.level = NSWindow.Level(rawValue: -1000); win.orderBack(nil)
func pid(_ k: String) -> Int { let s = Selector((k)); guard w.responds(to: s) else { return 0 }; typealias F = @convention(c) (AnyObject, Selector) -> Int32; return Int(unsafeBitCast(w.method(for: s), to: F.self)(w, s)) }
func foot(_ p: Int) -> Double { var r = rusage_info_v4(); let k = withUnsafeMutablePointer(to: &r) { $0.withMemoryRebound(to: rusage_info_t?.self, capacity: 1) { proc_pid_rusage(Int32(p), RUSAGE_INFO_V4, $0) } }; return k == 0 ? Double(r.ri_phys_footprint) / 1048576 : -1 }
var peak = 0.0, pw = 0.0, pg = 0.0
Timer.scheduledTimer(withTimeInterval: 0.05, repeats: true) { _ in let x = foot(pid("_webProcessIdentifier")), y = foot(pid("_gpuProcessIdentifier")); if x + y > peak { peak = x + y; pw = x; pg = y } }
w.load(URLRequest(url: URL(string: a[1])!))
DispatchQueue.global().async {
  while let l = readLine() {
    let p = l.split(separator: " ", maxSplits: 1).map(String.init), g = DispatchSemaphore(value: 0); if p.isEmpty { continue }
    let t = p.count > 1 ? p[1] : ""
    switch p[0] {
    case "wait": Thread.sleep(forTimeInterval: Double(t)!)
    case "js": DispatchQueue.main.async { w.callAsyncJavaScript("return (" + t + ")", arguments: [:], in: nil, in: .page) { r in switch r { case .success(let v): print("=", v); case .failure(let e): print("= ERR", (e as NSError).userInfo["WKJavaScriptExceptionMessage"] ?? e) }; g.signal() } }; _ = g.wait(timeout: .now() + 30)
    case "mem": DispatchQueue.main.async { let x = foot(pid("_webProcessIdentifier")), y = foot(pid("_gpuProcessIdentifier")); print(t.padding(toLength: 14, withPad: " ", startingAt: 0), "page", Int(x), "graphics", Int(y), "together", Int(x + y), "| highest", Int(peak), "(page", Int(pw), "graphics", Int(pg), ")"); peak = 0; g.signal() }; g.wait()
    case "size": DispatchQueue.main.async { let q = t.split(separator: "x").map { Double($0)! }; win.setContentSize(NSSize(width: q[0], height: q[1])); g.signal() }; g.wait()
    case "click": DispatchQueue.main.async { let q = t.split(separator: " ").map { Double($0)! }, at = NSPoint(x: q[0], y: H - q[1]); for k in [NSEvent.EventType.leftMouseDown, .leftMouseUp] { if let e = NSEvent.mouseEvent(with: k, location: at, modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: win.windowNumber, context: nil, eventNumber: 0, clickCount: 1, pressure: 1) { if k == .leftMouseDown { w.mouseDown(with: e) } else { w.mouseUp(with: e) } } }; g.signal() }; g.wait() // a real press, as the browser counts it
    case "go": DispatchQueue.main.async { w.load(URLRequest(url: URL(string: t)!)); g.signal() }; g.wait()
    case "shot": DispatchQueue.main.async { w.takeSnapshot(with: nil) { i, e in if let i = i, let c = i.tiffRepresentation, let b = NSBitmapImageRep(data: c), let j = b.representation(using: .jpeg, properties: [.compressionFactor: 0.85]) { try? j.write(to: URL(fileURLWithPath: t)) } else { print("no shot", e ?? "") }; g.signal() } }; _ = g.wait(timeout: .now() + 10)
    case "vm": DispatchQueue.main.async { let q = Process(); q.launchPath = "/usr/bin/footprint"; q.arguments = ["-p", String(pid(t == "gpu" ? "_gpuProcessIdentifier" : "_webProcessIdentifier"))]; try? q.run(); q.waitUntilExit(); g.signal() }; _ = g.wait(timeout: .now() + 40)
    default: print("?", l) }
  }
  exit(0)
}
app.run()
