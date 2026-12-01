// LocMate Compagnon : le nuage LocMate qui se promène sur le bureau du Mac.
// Aucune autorisation demandée : l'app ne lit que l'heure, l'app au premier plan,
// le temps d'inactivité, le rythme de frappe (un compteur, pas les touches) et la position du pointeur.

import AppKit
import QuartzCore
import ServiceManagement

// MARK: - Expressions

enum Mood: String, CaseIterable {
  case neutre, content, clin, regarde, concentre, surpris, repos
}

/// Un œil : barre (largeur, hauteur, décalage) ou arc (arc = 1). Repère du nuage : 1032 × 620.
struct Eye {
  var w: CGFloat = 54, h: CGFloat = 112, dx: CGFloat = 0, dy: CGFloat = 0, arc: CGFloat = 0
  static let bar = Eye()
  static let arcEye = Eye(w: 60, h: 40, dx: 0, dy: 0, arc: 1)

  mutating func approach(_ t: Eye, _ k: CGFloat) {
    w += (t.w - w) * k; h += (t.h - h) * k; dx += (t.dx - dx) * k; dy += (t.dy - dy) * k; arc += (t.arc - arc) * k
  }
}

func eyes(for mood: Mood) -> (Eye, Eye) {
  switch mood {
  case .neutre, .regarde: return (.bar, .bar)
  case .content: return (.arcEye, .arcEye)
  case .clin: return (.bar, .arcEye)
  case .concentre: let e = Eye(w: 54, h: 62, dx: 0, dy: 6, arc: 0); return (e, e)
  case .surpris: let e = Eye(w: 80, h: 80, dx: 0, dy: 0, arc: 0); return (e, e)
  case .repos: let e = Eye(w: 70, h: 26, dx: 0, dy: 20, arc: 0); return (e, e)
  }
}

/// Part du regard qui suit le pointeur, selon l'expression.
func lookAmount(_ mood: Mood) -> CGFloat {
  switch mood {
  case .regarde: return 1
  case .neutre: return 0.35
  case .surpris: return 0.25
  default: return 0
  }
}

// MARK: - Vue du nuage

final class CloudView: NSView {
  static let ratio: CGFloat = 620.0 / 1032.0
  static let pad: CGFloat = 26
  let rig = CALayer(), body = CALayer()
  let barL = CAShapeLayer(), barR = CAShapeLayer(), arcL = CAShapeLayer(), arcR = CAShapeLayer()
  var cloudW: CGFloat
  var left = Eye.bar, right = Eye.bar
  var onClick: (() -> Void)?, onDragStart: (() -> Void)?, onDrag: ((NSPoint) -> Void)?, onDragEnd: (() -> Void)?
  private var downAt: NSPoint?, dragging = false, grab = NSPoint.zero

  init(width: CGFloat, image: CGImage?) {
    cloudW = width
    super.init(frame: NSRect(origin: .zero, size: CloudView.windowSize(width)))
    wantsLayer = true
    layer?.addSublayer(rig)
    body.contents = image
    body.contentsGravity = .resizeAspect
    body.shadowColor = NSColor(srgbRed: 0.043, green: 0.184, blue: 0.502, alpha: 1).cgColor
    body.shadowOpacity = 0.26
    body.shadowRadius = 9
    body.shadowOffset = CGSize(width: 0, height: -5)
    rig.addSublayer(body)
    let ink = NSColor(srgbRed: 0.043, green: 0.184, blue: 0.502, alpha: 1).cgColor
    for b in [barL, barR] { b.fillColor = ink; rig.addSublayer(b) }
    for a in [arcL, arcR] { a.fillColor = nil; a.strokeColor = ink; a.lineCap = .round; rig.addSublayer(a) }
    layout(width: width)
  }
  required init?(coder: NSCoder) { fatalError() }

  static func windowSize(_ w: CGFloat) -> NSSize { NSSize(width: w + pad * 2, height: w * ratio + pad * 2) }

  func layout(width: CGFloat) {
    cloudW = width
    let size = CloudView.windowSize(width)
    setFrameSize(size)
    CATransaction.begin(); CATransaction.setDisableActions(true)
    let b = CGRect(x: 0, y: 0, width: width, height: width * CloudView.ratio)
    rig.bounds = b
    rig.position = CGPoint(x: size.width / 2, y: size.height / 2)
    for l in [body, barL, barR, arcL, arcR] { l.frame = b }
    let k = width / 1032
    arcL.lineWidth = 32 * k; arcR.lineWidth = 32 * k
    arcL.path = arcPath(441); arcR.path = arcPath(604)
    CATransaction.commit()
    drawEyes(blink: 1)
  }

  private func arcPath(_ cx: CGFloat) -> CGPath {
    let k = cloudW / 1032, H = cloudW * CloudView.ratio
    let p = CGMutablePath()
    p.move(to: CGPoint(x: (cx - 34) * k, y: H - 350 * k))
    p.addQuadCurve(to: CGPoint(x: (cx + 34) * k, y: H - 350 * k), control: CGPoint(x: cx * k, y: H - 262 * k))
    return p
  }

  private func barPath(_ cx: CGFloat, _ e: Eye, _ blink: CGFloat) -> CGPath {
    let k = cloudW / 1032, H = cloudW * CloudView.ratio
    let h = max(14, e.h * blink), w = e.w + (e.h - h) * 0.12
    let r = CGRect(x: (cx + e.dx - w / 2) * k, y: H - (319 + e.dy + h / 2) * k, width: w * k, height: h * k)
    let c = min(r.width, r.height) / 2 * 0.999
    return CGPath(roundedRect: r, cornerWidth: c, cornerHeight: c, transform: nil)
  }

  /// blink : 1 = œil ouvert, 0 = fermé.
  func drawEyes(blink: CGFloat) {
    CATransaction.begin(); CATransaction.setDisableActions(true)
    barL.path = barPath(441, left, blink); barR.path = barPath(604, right, blink)
    barL.opacity = Float(1 - left.arc); arcL.opacity = Float(left.arc)
    barR.opacity = Float(1 - right.arc); arcR.opacity = Float(right.arc)
    CATransaction.commit()
  }

  func pose(offset: CGPoint, tilt: CGFloat, scale: CGFloat) {
    CATransaction.begin(); CATransaction.setDisableActions(true)
    rig.position = CGPoint(x: bounds.width / 2 + offset.x, y: bounds.height / 2 + offset.y)
    rig.transform = CATransform3DScale(CATransform3DMakeRotation(tilt, 0, 0, 1), scale, scale, 1)
    CATransaction.commit()
  }

  // Souris : un clic = clin d'œil, un glisser = on le déplace.
  override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
  override func mouseDown(with e: NSEvent) {
    downAt = NSEvent.mouseLocation; dragging = false
    if let w = window { grab = NSPoint(x: w.frame.midX - downAt!.x, y: w.frame.midY - downAt!.y) }
  }
  override func mouseDragged(with e: NSEvent) {
    guard let d = downAt else { return }
    let m = NSEvent.mouseLocation
    if !dragging, hypot(m.x - d.x, m.y - d.y) > 3 { dragging = true; onDragStart?() }
    if dragging { onDrag?(NSPoint(x: m.x + grab.x, y: m.y + grab.y)) }
  }
  override func mouseUp(with e: NSEvent) {
    if dragging { onDragEnd?() } else { onClick?() }
    downAt = nil; dragging = false
  }
}

// MARK: - Ce que fait l'utilisateur

enum Activity { case write, read, talk, call, media, other }

func activity(for bundle: String?) -> Activity {
  guard let b = bundle?.lowercased() else { return .other }
  let table: [(Activity, [String])] = [
    (.call, ["us.zoom.xos", "com.apple.facetime", "com.microsoft.teams", "com.cisco.webex", "com.google.meet"]),
    (.write, ["com.microsoft.vscode", "com.todesktop.230313mzl4w4u92", "com.apple.dt.xcode", "com.apple.terminal",
              "com.googlecode.iterm2", "dev.warp", "com.apple.iwork", "com.microsoft.word", "com.microsoft.excel",
              "com.microsoft.powerpoint", "notion.id", "com.apple.notes", "md.obsidian", "com.apple.textedit",
              "com.figma.desktop", "com.anthropic.claude", "com.openai.chat", "com.jetbrains", "com.sublimetext"]),
    (.talk, ["com.apple.mail", "com.apple.mobilesms", "com.tinyspeck.slackmacgap", "net.whatsapp", "com.microsoft.outlook",
             "ru.keepcoder.telegram", "com.hnc.discord", "com.readdle.smartemail", "com.superhuman"]),
    (.media, ["com.apple.music", "com.spotify.client", "com.apple.tv", "com.apple.photos", "org.videolan.vlc",
              "com.apple.quicktimeplayerx", "com.apple.podcasts"]),
    (.read, ["com.apple.safari", "com.google.chrome", "company.thebrowser", "org.mozilla.firefox", "com.microsoft.edgemac",
             "com.brave.browser", "com.apple.preview", "com.apple.finder", "com.apple.ibooksx", "com.operasoftware"]),
  ]
  for (a, ids) in table where ids.contains(where: { b.hasPrefix($0) }) { return a }
  return .other
}

func idleSeconds() -> Double {
  CGEventSource.secondsSinceLastEventType(.combinedSessionState, eventType: CGEventType(rawValue: ~0)!)
}
func keyCounter() -> UInt32 { CGEventSource.counterForEventType(.combinedSessionState, eventType: .keyDown) }

/// Cadre de la plus grande fenêtre de l'app au premier plan (coordonnées Cocoa). Seule la position est lue.
func frontWindowFrame(pid: pid_t) -> NSRect? {
  guard let list = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]],
        let top = NSScreen.screens.first?.frame.height else { return nil }
  var best: NSRect?
  for w in list {
    guard (w[kCGWindowOwnerPID as String] as? pid_t) == pid, (w[kCGWindowLayer as String] as? Int) == 0,
          let d = w[kCGWindowBounds as String] as? NSDictionary, let r = CGRect(dictionaryRepresentation: d),
          r.width > 320, r.height > 220 else { continue }
    let c = NSRect(x: r.minX, y: top - r.maxY, width: r.width, height: r.height)
    if best == nil || c.width * c.height > best!.width * best!.height { best = c }
  }
  return best
}

// MARK: - Mouvement amorti (pas de rebond)

func smoothDamp(_ cur: CGFloat, _ target: CGFloat, _ vel: inout CGFloat, time: CGFloat, maxSpeed: CGFloat, dt: CGFloat) -> CGFloat {
  let omega = 2 / max(0.0001, time), x = omega * dt
  let ex = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
  let maxChange = maxSpeed * time
  let change = min(max(cur - target, -maxChange), maxChange)
  let tgt = cur - change
  let temp = (vel + omega * change) * dt
  vel = (vel - omega * temp) * ex
  var out = tgt + (change + temp) * ex
  if (target - cur > 0) == (out > target) { out = target; vel = 0 }
  return out
}

// MARK: - Application

final class Companion: NSObject, NSApplicationDelegate {
  let defaults = UserDefaults.standard
  var panel: NSPanel!, view: CloudView!, status: NSStatusItem!
  var stateItem = NSMenuItem(), roamItem = NSMenuItem(), topItem = NSMenuItem(), loginItem = NSMenuItem(), showItem = NSMenuItem()
  var sizeItems: [NSMenuItem] = []
  var timer: Timer?, last = CACurrentMediaTime(), frame = 0

  // position et mouvement
  var pos = NSPoint.zero, vel = CGPoint.zero, target = NSPoint.zero
  var nextMoveAt = 0.0, dragging = false, perched = false, perchRel: CGFloat = 0.7, typedPerch = false
  var phase = 0.0, tilt: CGFloat = 0, breath: CGFloat = 1, look = CGPoint.zero

  // humeur
  var mood = Mood.neutre, reason = "", queue: [(Mood, Double)] = [], queueUntil = 0.0
  var blinkAt = 0.0, blinkT = -1.0
  var keys: [UInt32] = [], lastKeys = keyCounter(), lastIdle = 0.0, lastActivity = Activity.other
  var lastMouse = NSPoint.zero, mouseMovedAt = 0.0, asleep = false, greetedDay = -1
  let debug = CommandLine.arguments.contains("--debug")

  var roam: Bool { defaults.object(forKey: "roam") as? Bool ?? true }
  var onTop: Bool { defaults.object(forKey: "onTop") as? Bool ?? true }
  var width: CGFloat { CGFloat(defaults.object(forKey: "width") as? Double ?? 120) }

  func applicationDidFinishLaunching(_ n: Notification) {
    let me = NSRunningApplication.current
    if NSRunningApplication.runningApplications(withBundleIdentifier: Bundle.main.bundleIdentifier ?? "-").contains(where: { $0 != me }) {
      NSApp.terminate(nil); return
    }
    view = CloudView(width: width, image: Companion.cloudImage())
    panel = NSPanel(contentRect: view.frame, styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
    panel.isOpaque = false; panel.backgroundColor = .clear; panel.hasShadow = false
    panel.hidesOnDeactivate = false; panel.isFloatingPanel = true
    panel.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
    panel.contentView = view
    applyLevel()
    view.onClick = { [weak self] in self?.say([(.clin, 1.4)]) }
    view.onDragStart = { [weak self] in self?.dragging = true; self?.perched = false }
    view.onDrag = { [weak self] p in guard let s = self else { return }; s.pos = s.clamp(p); s.target = s.pos; s.vel = .zero }
    view.onDragEnd = { [weak self] in
      guard let s = self else { return }
      s.dragging = false; s.nextMoveAt = CACurrentMediaTime() + 120; s.say([(.content, 1.4)])
    }

    let vf = screen().visibleFrame
    pos = NSPoint(x: vf.maxX - width * 1.2, y: vf.maxY - width * 0.9)
    target = pos
    nextMoveAt = CACurrentMediaTime() + 8
    blinkAt = CACurrentMediaTime() + 3
    buildMenu()
    say([(.content, 2.6)])
    panel.orderFrontRegardless()

    NSWorkspace.shared.notificationCenter.addObserver(self, selector: #selector(appChanged), name: NSWorkspace.didActivateApplicationNotification, object: nil)
    let t = Timer(timeInterval: 1.0 / 60.0, repeats: true) { [weak self] _ in self?.tick() }
    t.tolerance = 0.004
    RunLoop.main.add(t, forMode: .common)
    timer = t
    let b = Timer(timeInterval: 1, repeats: true) { [weak self] _ in self?.think() }
    RunLoop.main.add(b, forMode: .common)
    think()
  }

  static func cloudImage() -> CGImage? {
    guard let url = Bundle.main.url(forResource: "mate", withExtension: "png"), let img = NSImage(contentsOf: url) else { return nil }
    return img.cgImage(forProposedRect: nil, context: nil, hints: nil)
  }

  func screen() -> NSScreen {
    NSScreen.screens.first(where: { $0.frame.contains(pos) }) ?? NSScreen.main ?? NSScreen.screens[0]
  }
  func clamp(_ p: NSPoint) -> NSPoint {
    let s = NSScreen.screens.first(where: { $0.frame.contains(p) }) ?? screen()
    let f = s.visibleFrame, hw = width / 2, hh = width * CloudView.ratio / 2
    return NSPoint(x: min(max(p.x, f.minX + hw + 6), f.maxX - hw - 6), y: min(max(p.y, f.minY + hh + 6), f.maxY - hh - 4))
  }
  func applyLevel() {
    panel.level = onTop ? .floating : NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.desktopIconWindow)) + 1)
  }

  /// Expression passagère, jouée avant de revenir à l'humeur du moment.
  func say(_ seq: [(Mood, Double)]) { queue = seq; queueUntil = 0 }

  @objc func appChanged(_ n: Notification) {
    let app = n.userInfo?[NSWorkspace.applicationUserInfoKey] as? NSRunningApplication
    let a = activity(for: app?.bundleIdentifier)
    guard a != lastActivity, !asleep else { lastActivity = a; return }
    lastActivity = a
    perched = false; typedPerch = false
    say(a == .talk ? [(.clin, 1.3)] : [(.regarde, 1.2)])
    if a == .call { goToCorner() }
  }

  // MARK: Décider (une fois par seconde)

  func think() {
    let now = CACurrentMediaTime(), cal = Calendar.current, date = Date()
    let hour = cal.component(.hour, from: date), day = cal.ordinality(of: .day, in: .year, for: date) ?? 0
    let idle = idleSeconds()
    let k = keyCounter(); keys.append(k &- lastKeys); lastKeys = k
    if keys.count > 10 { keys.removeFirst() }
    let typed = keys.reduce(0, +)
    let m = NSEvent.mouseLocation
    if hypot(m.x - lastMouse.x, m.y - lastMouse.y) > 2 { mouseMovedAt = now; lastMouse = m }
    let front = NSWorkspace.shared.frontmostApplication
    let act = activity(for: front?.bundleIdentifier)
    let night = hour >= 22 || hour < 6

    // retour après une absence
    if lastIdle > 180, idle < 5 {
      if hour >= 5, hour < 12, greetedDay != day { greetedDay = day; say([(.surpris, 0.7), (.content, 3.2)]) }
      else { say([(.surpris, 0.8), (.content, 1.8)]) }
      nextMoveAt = now + 6
    }
    lastIdle = idle

    var base = Mood.neutre, why = "à vos côtés", canRoam = true
    asleep = false
    if idle > 180 || (night && idle > 40) {
      base = .repos; why = night ? "il se repose, il est tard" : "il se repose, vous êtes absent"; canRoam = false; asleep = true
    } else if act == .call {
      base = .neutre; why = "en appel : il reste dans son coin"; canRoam = false
    } else if typed >= 25 {
      base = .concentre; why = "concentré avec vous, vous écrivez"; canRoam = false
      if !typedPerch { typedPerch = true; perchOnWindow(rel: 0.86) }
    } else if act == .media {
      base = .content; why = "content, moment de détente"
    } else if act == .read, now - mouseMovedAt < 2.5 {
      base = .regarde; why = "il suit ce que vous regardez"
    } else if hour >= 12, hour < 14 {
      base = .content; why = "content, c'est l'heure de la pause"
    } else if night {
      base = .repos; why = "fatigué, il est tard"
    } else if hour >= 19 {
      why = "tranquille, la journée se termine"
    } else if hour < 12 {
      why = "en forme, bonne matinée"
    }
    if typed < 4 { typedPerch = false }

    // expressions passagères
    if !queue.isEmpty {
      if queueUntil == 0 { queueUntil = now + queue[0].1 }
      if now >= queueUntil { queue.removeFirst(); queueUntil = queue.isEmpty ? 0 : now + queue[0].1 }
    }
    mood = dragging ? .surpris : (queue.first?.0 ?? base)
    reason = why
    stateItem.title = "En ce moment : \(why)"

    // fenêtre suivie quand il est perché
    if perched, !dragging, let pid = front?.processIdentifier, let wf = frontWindowFrame(pid: pid), let p = perchPoint(wf, rel: perchRel) { target = p }

    // se promener
    if roam, canRoam, !dragging, now >= nextMoveAt {
      let lively = hour < 12 ? 0.8 : (hour < 19 ? 1.0 : 1.9)
      nextMoveAt = now + Double.random(in: 22...55) * lively
      if Bool.random(), let pid = front?.processIdentifier, let wf = frontWindowFrame(pid: pid), let p = perchPoint(wf, rel: CGFloat.random(in: 0.12...0.88)) {
        perched = true; target = p
      } else { perched = false; target = wanderPoint() }
    }
    if debug { print("\(mood.rawValue) · \(why) · idle \(Int(idle)) s · frappes/10 s \(typed) · \(front?.bundleIdentifier ?? "-") · cible \(Int(target.x)),\(Int(target.y))") }
  }

  /// Posé sur le bord haut d'une fenêtre, s'il y a la place au-dessus.
  func perchPoint(_ wf: NSRect, rel: CGFloat) -> NSPoint? {
    let h = width * CloudView.ratio
    guard let s = NSScreen.screens.first(where: { $0.frame.intersects(wf) }) else { return nil }
    let y = wf.maxY + h * 0.26
    guard y + h / 2 <= s.visibleFrame.maxY - 2, wf.width > width * 2 else { return nil }
    perchRel = rel
    return NSPoint(x: wf.minX + width * 0.6 + (wf.width - width * 1.2) * rel, y: y)
  }
  func perchOnWindow(rel: CGFloat) {
    guard roam, let pid = NSWorkspace.shared.frontmostApplication?.processIdentifier, let wf = frontWindowFrame(pid: pid),
          let p = perchPoint(wf, rel: rel) else { return }
    perched = true; target = p
  }
  func wanderPoint() -> NSPoint {
    let f = screen().visibleFrame.insetBy(dx: width * 0.7, dy: width * 0.5), m = NSEvent.mouseLocation
    for _ in 0..<12 {
      var p = NSPoint(x: CGFloat.random(in: f.minX...f.maxX), y: CGFloat.random(in: f.minY...f.maxY))
      if Int.random(in: 0..<10) < 7 {   // le plus souvent près d'un bord, pour ne pas gêner
        switch Int.random(in: 0..<4) {
        case 0: p.y = f.maxY - CGFloat.random(in: 0...70)
        case 1: p.x = f.maxX - CGFloat.random(in: 0...90)
        case 2: p.x = f.minX + CGFloat.random(in: 0...90)
        default: p.y = f.minY + CGFloat.random(in: 0...60)
        }
      }
      if hypot(p.x - m.x, p.y - m.y) > 260 { return p }
    }
    return NSPoint(x: f.maxX, y: f.maxY)
  }
  func goToCorner() {
    let f = screen().visibleFrame.insetBy(dx: width * 0.7, dy: width * 0.5)
    perched = false; target = NSPoint(x: pos.x > f.midX ? f.maxX : f.minX, y: f.minY)
  }

  // MARK: Animer (60 images par seconde en mouvement, 30 au repos)

  func tick() {
    let now = CACurrentMediaTime()
    frame += 1
    let moving = hypot(target.x - pos.x, target.y - pos.y) > 0.5 || hypot(vel.x, vel.y) > 0.5
    if !moving, !dragging, blinkT < 0, frame % 2 == 1 { return }
    let dt = CGFloat(min(0.1, now - last)); last = now
    guard panel.isVisible else { return }

    if !dragging {
      pos.x = smoothDamp(pos.x, target.x, &vel.x, time: 1.9, maxSpeed: 150, dt: dt)
      pos.y = smoothDamp(pos.y, target.y, &vel.y, time: 1.9, maxSpeed: 150, dt: dt)
    }
    // flottement, respiration, légère inclinaison dans le sens du déplacement
    phase += Double(dt)
    let calm: CGFloat = asleep ? 0.45 : 1
    let bob = CGFloat(sin(phase * 2 * .pi / (asleep ? 6.5 : 4.4))) * 3 * calm
    let wantTilt = max(-0.05, min(0.05, -vel.x / 150 * 0.05))
    tilt += (wantTilt - tilt) * min(1, dt * 4)
    let wantBreath = 1 + CGFloat(sin(phase * 2 * .pi / (asleep ? 5.5 : 4.4))) * (asleep ? 0.014 : 0.006)
    breath += (wantBreath - breath) * min(1, dt * 6)

    // regard vers le pointeur
    let m = NSEvent.mouseLocation, dx = m.x - pos.x, dy = m.y - pos.y, d = max(1, hypot(dx, dy))
    let reach = min(1, d / 220), amt = lookAmount(mood)
    look.x += (dx / d * reach * amt - look.x) * min(1, dt * 7)
    look.y += (dy / d * reach * amt - look.y) * min(1, dt * 7)

    var (l, r) = eyes(for: mood)
    for e in [0, 1] {
      var t = e == 0 ? l : r
      if t.arc == 0 { t.dx += look.x * 46; t.dy -= look.y * 16 }
      if e == 0 { l = t } else { r = t }
    }
    let k = min(1, dt * 13)
    view.left.approach(l, k); view.right.approach(r, k)

    // clignement
    var blink: CGFloat = 1
    if blinkT < 0, now >= blinkAt, mood != .repos { blinkT = 0 }
    if blinkT >= 0 {
      blinkT += Double(dt)
      let p = blinkT / 0.17
      blink = CGFloat(p < 0.5 ? 1 - p * 2 : (p - 0.5) * 2)
      if p >= 1 { blinkT = -1; blink = 1; blinkAt = now + Double.random(in: 2.8...7) }
    }
    view.drawEyes(blink: max(0, blink))

    let origin = NSPoint(x: pos.x - view.bounds.width / 2, y: pos.y - view.bounds.height / 2)
    let whole = NSPoint(x: origin.x.rounded(.down), y: origin.y.rounded(.down))
    if panel.frame.origin != whole { panel.setFrameOrigin(whole) }
    view.pose(offset: CGPoint(x: origin.x - whole.x, y: origin.y - whole.y + bob), tilt: tilt, scale: breath)
  }

  // MARK: Menu

  func buildMenu() {
    status = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
    if let url = Bundle.main.url(forResource: "menubar", withExtension: "png"), let img = NSImage(contentsOf: url) {
      img.size = NSSize(width: 26, height: 15); img.isTemplate = true; status.button?.image = img
    } else { status.button?.title = "LocMate" }
    let menu = NSMenu()
    stateItem = NSMenuItem(title: "En ce moment : à vos côtés", action: nil, keyEquivalent: ""); stateItem.isEnabled = false
    menu.addItem(stateItem); menu.addItem(.separator())
    showItem = item("Masquer LocMate", #selector(toggleShow)); menu.addItem(showItem)
    roamItem = item("Se promener", #selector(toggleRoam)); roamItem.state = roam ? .on : .off; menu.addItem(roamItem)
    topItem = item("Au-dessus des fenêtres", #selector(toggleTop)); topItem.state = onTop ? .on : .off; menu.addItem(topItem)
    let sizes = NSMenuItem(title: "Taille", action: nil, keyEquivalent: ""), sub = NSMenu()
    for (name, w) in [("Petit", 90), ("Moyen", 120), ("Grand", 170)] {
      let it = item(name, #selector(setSize(_:))); it.tag = w; it.state = Int(width) == w ? .on : .off
      sub.addItem(it); sizeItems.append(it)
    }
    sizes.submenu = sub; menu.addItem(sizes)
    menu.addItem(.separator())
    loginItem = item("Ouvrir au démarrage du Mac", #selector(toggleLogin))
    loginItem.state = SMAppService.mainApp.status == .enabled ? .on : .off
    menu.addItem(loginItem)
    menu.addItem(.separator())
    menu.addItem(item("Quitter LocMate Compagnon", #selector(quit)))
    status.menu = menu
  }
  func item(_ title: String, _ sel: Selector) -> NSMenuItem {
    let it = NSMenuItem(title: title, action: sel, keyEquivalent: ""); it.target = self; return it
  }
  @objc func toggleShow() {
    if panel.isVisible { panel.orderOut(nil); showItem.title = "Afficher LocMate" }
    else { last = CACurrentMediaTime(); panel.orderFrontRegardless(); showItem.title = "Masquer LocMate"; say([(.content, 1.6)]) }
  }
  @objc func toggleRoam() {
    defaults.set(!roam, forKey: "roam"); roamItem.state = roam ? .on : .off
    if roam { nextMoveAt = CACurrentMediaTime() + 2 } else { perched = false; target = pos }
  }
  @objc func toggleTop() { defaults.set(!onTop, forKey: "onTop"); topItem.state = onTop ? .on : .off; applyLevel() }
  @objc func setSize(_ s: NSMenuItem) {
    defaults.set(Double(s.tag), forKey: "width")
    sizeItems.forEach { $0.state = $0 == s ? .on : .off }
    view.layout(width: width)
    panel.setContentSize(view.frame.size)
    pos = clamp(pos); target = pos
  }
  @objc func toggleLogin() {
    do {
      if SMAppService.mainApp.status == .enabled { try SMAppService.mainApp.unregister() } else { try SMAppService.mainApp.register() }
    } catch {
      let a = NSAlert(); a.messageText = "Réglage impossible"
      a.informativeText = "Placez d'abord « LocMate Compagnon » dans le dossier Applications, puis réessayez.\n\n\(error.localizedDescription)"
      NSApp.activate(ignoringOtherApps: true); a.runModal()
    }
    loginItem.state = SMAppService.mainApp.status == .enabled ? .on : .off
  }
  @objc func quit() { NSApp.terminate(nil) }
}

// MARK: - Contrôle : une image par expression (sans lancer l'app)

func snapshot(to dir: String) {
  let v = CloudView(width: 300, image: Companion.cloudImage())
  for m in Mood.allCases {
    (v.left, v.right) = eyes(for: m)
    if m == .regarde { v.left.dx = 46; v.right.dx = 46 }
    v.drawEyes(blink: 1)
    let s = v.bounds.size
    guard let ctx = CGContext(data: nil, width: Int(s.width * 2), height: Int(s.height * 2), bitsPerComponent: 8, bytesPerRow: 0,
                              space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { continue }
    ctx.setFillColor(CGColor(srgbRed: 0.45, green: 0.68, blue: 0.96, alpha: 1)); ctx.fill(CGRect(x: 0, y: 0, width: s.width * 2, height: s.height * 2))
    ctx.scaleBy(x: 2, y: 2)
    v.layer?.render(in: ctx)
    if let img = ctx.makeImage(), let data = NSBitmapImageRep(cgImage: img).representation(using: .png, properties: [:]) {
      try? data.write(to: URL(fileURLWithPath: dir).appendingPathComponent("\(m.rawValue).png"))
    }
  }
}

let app = NSApplication.shared
if let i = CommandLine.arguments.firstIndex(of: "--snapshot"), CommandLine.arguments.count > i + 1 {
  snapshot(to: CommandLine.arguments[i + 1]); exit(0)
}
setlinebuf(stdout)
let delegate = Companion()
app.delegate = delegate
app.setActivationPolicy(.accessory)
app.run()
