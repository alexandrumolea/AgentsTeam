import AppKit
import SwiftUI

/// Rulare fără ecran, pentru teste și pentru agenți:
/// - `Destinatie --exporta` scrie exportul „Cum mă organizez” și închide aplicația;
/// - `Destinatie --captura <fisier.png>` desenează ecranul Destinație (1440 × 860, @2x) și închide aplicația.
///   Cu `--ecran luna` desenează ecranul lunii curente (DESTINATIE_LUNA=AAAA-LL alege alta).
///   Cu `--ecran echipa` desenează ecranul Echipa (lățime 1440, înălțimea cât conținutul, minim 860).
///   Cu `--ecran echipa --fisa <slug>` desenează fișa agentului peste organigramă (1440 × 860);
///   `--fisa-vedere lectii|memorie|actiuni` deschide vederea „Toate”.
/// - `Destinatie --zbor <idPas> --captura <fisier.gif>` desenează, cadru cu cadru, cum coboară un pas deschis
///   în rândul „Făcute” din Harta lunii (fără să scrie în date) și le pune într-un GIF.
/// - `Destinatie --fise-cifre` scrie cifrele de control ale fișelor (lecții, memorie, făcute, deschise).
///   Merge și când ecranul Mac-ului e blocat sau captura de ecran nu e permisă.
enum FaraFereastra {
    static var args: [String] { ProcessInfo.processInfo.arguments }
    static var captura: String? { args.firstIndex(of: "--captura").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } }
    static var ecran: String { args.firstIndex(of: "--ecran").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } ?? "destinatie" }
    static var fisa: String? { args.firstIndex(of: "--fisa").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } }
    static var fisaVedere: VedereFisa? { args.firstIndex(of: "--fisa-vedere").flatMap { $0 + 1 < args.count ? VedereFisa(rawValue: args[$0 + 1]) : nil } }
    static var zbor: String? { args.firstIndex(of: "--zbor").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } }
    static var ceruta: Bool { args.contains("--exporta") || args.contains("--fise-cifre") || captura != nil }

    @MainActor
    static func dacaECeruta(store: Store, nav: Nav) async {
        if ProbaLive.activ { await ProbaLive.ruleaza(store: store, nav: nav); return }
        guard ceruta else { return }
        // Doar starea fișei; ecranul nu se schimbă (schimbarea ecranului închide fișa).
        nav.fisa = fisa
        nav.vedere = fisaVedere
        if args.contains("--fise-cifre") {
            // Cifrele de control ale fișei (specificația Ioanei, secțiunea 6), câte un rând pe agent.
            var out = "agent    lectii (Alex, Elena)  memorie  facute  deschise (la tine)\n"
            for a in store.echipa.ordineFisa {
                guard let f = store.fise[a.id] else { continue }
                let alex = f.lectii.filter { $0.deLa == "Alex" }.count, elena = f.lectii.filter { $0.deLa == "Elena" }.count
                out += "\(a.id.padding(toLength: 8, withPad: " ", startingAt: 0)) \(f.nLectii) (\(f.privat ? "-" : String(alex)), \(f.privat ? "-" : String(elena)))  \(f.nMemorie)  \(f.nFacute)  \(f.nDeschise) (\(f.nLaTine))\n"
            }
            FileHandle.standardOutput.write(out.data(using: .utf8)!)
        } else if let cale = captura, let id = zbor {
            ProbaZbor.gif(store: store, nav: nav, id: id, cale: cale)
        } else if let cale = captura {
            let v = Group {
                if ecran == "echipa", fisa != nil {
                    // fișa agentului peste organigramă, ca în aplicație (1440 × 860)
                    ZStack(alignment: .topLeading) {
                        Fundal()
                        EchipaContinut().frame(width: 1440).frame(height: 860, alignment: .top).clipped().blur(radius: 6)
                        FisaStrat(marime: CGSize(width: 1440, height: 860))
                    }
                    .frame(width: 1440, height: 860).clipped()
                    .environment(\.inCaptura, true)
                } else if ecran == "echipa" {
                    EchipaContinut().frame(width: 1440).frame(minHeight: 860, alignment: .top)
                        .background(Fundal())
                } else if ecran == "luna" {
                    // luna curentă (sau DESTINATIE_LUNA), înălțimea cât conținutul
                    LunaView(luna: ProcessInfo.processInfo.environment["DESTINATIE_LUNA"] ?? store.lunaCurenta)
                        .frame(width: 1440).frame(minHeight: 860, alignment: .top).background(Fundal())
                } else {
                    ZStack { Fundal(); DestinatieView() }.frame(width: 1440, height: 860)
                }
            }
                .environment(store).environment(nav)
                .environment(\.colorScheme, .light)
            let r = ImageRenderer(content: v)
            r.scale = 2
            if let img = r.cgImage, let png = NSBitmapImageRep(cgImage: img).representation(using: .png, properties: [:]) {
                try? png.write(to: URL(fileURLWithPath: cale))
            }
        } else {
            Export.ruleaza(store)
        }
        NSApp.terminate(nil)
    }
}
