import AppKit
import SwiftUI

/// Rulare fără ecran, pentru teste și pentru agenți:
/// - `Destinatie --exporta` scrie exportul „Cum mă organizez” și închide aplicația;
/// - `Destinatie --captura <fisier.png>` desenează ecranul Destinație (1440 × 860, @2x) și închide aplicația.
///   Cu `--ecran luna` desenează ecranul lunii curente (DESTINATIE_LUNA=AAAA-LL alege alta).
///   Cu `--ecran echipa` desenează ecranul Echipa (lățime 1440, înălțimea cât conținutul, minim 860).
///   Cu `--ecran departamente` (sau `--ecran echipa --fata departamente`) desenează fața „Departamentele”;
///   cu `--lista <departament>` (sau `--facute`), panoul „Făcute” deschis peste ea (1440 × 860).
///   Cu `--ecran echipa --fisa <slug>` desenează fișa agentului peste organigramă (1440 × 860);
///   `--fisa-vedere lectii|memorie|actiuni` deschide vederea „Toate”.
/// - `Destinatie --zbor <idPas> --captura <fisier.gif>` desenează, cadru cu cadru, cum coboară un pas deschis
///   în rândul „Făcute” din Harta lunii (fără să scrie în date) și le pune într-un GIF.
/// - `Destinatie --fise-cifre` scrie cifrele de control ale fișelor (lecții, memorie, făcute, deschise).
/// - `Destinatie --departamente-cifre` scrie, ca JSON, action planul fiecărui departament (id-urile, în ordine),
///   ca testul din cli/teste să-l compare cu `actionPlan` din reguli.mjs.
///   Merge și când ecranul Mac-ului e blocat sau captura de ecran nu e permisă.
enum FaraFereastra {
    static var args: [String] { ProcessInfo.processInfo.arguments }
    static var captura: String? { args.firstIndex(of: "--captura").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } }
    static var ecran: String { args.firstIndex(of: "--ecran").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } ?? "destinatie" }
    static var fisa: String? { args.firstIndex(of: "--fisa").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } }
    static var fisaVedere: VedereFisa? { args.firstIndex(of: "--fisa-vedere").flatMap { $0 + 1 < args.count ? VedereFisa(rawValue: args[$0 + 1]) : nil } }
    static var fata: String? { args.firstIndex(of: "--fata").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } }
    /// `--lista <dep>` (sau `--facute <dep>`): panoul „Făcute” al departamentului, pe luna curentă (DESTINATIE_LUNA alege alta).
    static var lista: String? {
        for k in ["--lista", "--facute"] { if let i = args.firstIndex(of: k), i + 1 < args.count { return args[i + 1] } }
        return nil
    }
    static var departamente: Bool { ecran == "departamente" || (ecran == "echipa" && fata == "departamente") }
    static var zbor: String? { args.firstIndex(of: "--zbor").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } }
    static var ceruta: Bool { args.contains("--exporta") || args.contains("--fise-cifre") || args.contains("--departamente-cifre") || captura != nil }

    @MainActor
    static func dacaECeruta(store: Store, nav: Nav) async {
        if ProbaLive.activ { await ProbaLive.ruleaza(store: store, nav: nav); return }
        guard ceruta else { return }
        // Doar starea fișei; ecranul nu se schimbă (schimbarea ecranului închide fișa).
        nav.fisa = fisa
        nav.vedere = fisaVedere
        nav.echipa = departamente || lista != nil ? .departamente : .oameni
        nav.facute = lista.map { FacuteDep(dep: $0, luna: ProcessInfo.processInfo.environment["DESTINATIE_LUNA"] ?? store.lunaCurenta) }
        if args.contains("--departamente-cifre") {
            // action planul și ce s-a închis în luna curentă (DESTINATIE_LUNA alege alta), pe motiv
            struct Cifre: Encodable { var action_plan: [String: [String]] = [:]; var inchise: [String: [String: [String]]] = [:] }
            var d = Cifre()
            let luna = ProcessInfo.processInfo.environment["DESTINATIE_LUNA"] ?? store.lunaCurenta
            for dep in store.departamente?.departamente ?? [] {
                d.action_plan[dep.id] = store.actionPlan(dep.id).map(\.pas.id)
                d.inchise[dep.id] = Dictionary(grouping: store.inchise(dep.id, luna: luna), by: \.motiv).mapValues { $0.map(\.pas.id) }
            }
            let e = JSONEncoder()
            e.outputFormatting = [.sortedKeys]
            FileHandle.standardOutput.write((try? e.encode(d)) ?? Data())
            FileHandle.standardOutput.write("\n".data(using: .utf8)!)
        } else if args.contains("--fise-cifre") {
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
                } else if lista != nil {
                    // panoul „Făcute” peste fața „Departamentele” (1440 × 860), ca fișa
                    ZStack(alignment: .topLeading) {
                        Fundal()
                        DepartamenteContinut().frame(width: 1440).frame(height: 860, alignment: .top).clipped().blur(radius: 6)
                        FacuteStrat(marime: CGSize(width: 1440, height: 860))
                    }
                    .frame(width: 1440, height: 860).clipped()
                    .environment(\.inCaptura, true)
                } else if departamente {
                    DepartamenteContinut().frame(width: 1440).frame(minHeight: 860, alignment: .top)
                        .background(Fundal())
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
