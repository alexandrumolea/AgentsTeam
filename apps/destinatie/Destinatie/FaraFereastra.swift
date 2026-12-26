import AppKit
import SwiftUI

/// Rulare fără ecran, pentru teste și pentru agenți:
/// - `Destinatie --exporta` scrie exportul „Cum mă organizez” și închide aplicația;
/// - `Destinatie --captura <fisier.png>` desenează ecranul Destinație (1440 × 860, @2x) și închide aplicația.
///   Cu `--ecran echipa` desenează ecranul Echipa (lățime 1440, înălțimea cât conținutul, minim 860).
///   Cu `--ecran departamente` (sau `--ecran echipa --fata departamente`) desenează fața „Departamentele”;
///   cu `--lista <departament>` (sau `--facute`), panoul „Făcute” deschis peste ea (1440 × 860).
///   Cu `--ecran echipa --fisa <slug>` desenează fișa agentului peste organigramă (1440 × 860);
///   `--fisa-vedere lectii|memorie|actiuni` deschide vederea „Toate”.
/// - `Destinatie --zbor <idPas> --captura <fisier.gif>` desenează, cadru cu cadru, cum coboară un pas deschis
///   în rândul „Făcute” din Harta lunii (fără să scrie în date) și le pune într-un GIF.
///   Cu `--ecran personal` desenează modulul Personal (cu P1 la vedere, ca în aplicație); `--adauga <arie>` deschide câmpul „+ Adaugă”;
///   `--lista personal:P3` deschide panoul „făcute” al ariei peste el. `--mod mai-tarziu|in-asteptare` schimbă panoul
///   în lista de pe board („mai târziu”, „în așteptare”). `--zi-nutritie AAAA-LL-ZZ` alege ziua din „Pe farfurie”,
///   `--vedere-nutritie luna` deschide vederea lunii (`--luna-nutritie AAAA-LL` alege luna; implicit luna zilei afișate;
///   `--masura-luna calorii|saturate` alege măsura din comutatorul lunii, implicit punctaj),
///   `--raft <id>` lasă doar un raft în „Ce îmi face bine”. `--sala-toate` deschide toată lista „La sală” („încă N ›” apăsat);
///   `--latime <pt>` schimbă lățimea capturii Personal (implicit 1440). `--ecran sala [--latime <pt>]` desenează doar
///   cardul „La sală”, cu marginile paginii (pe lățimi sub minimul ferestrei se vede și forma pe două rânduri).
/// - `Destinatie --adauga-personal "<text>" [--arie P3] [--termen AAAA-LL-ZZ]` scrie un lucru personal (ca `dest personal`)
///   și `Destinatie --bifa-personal <id> [--redeschide]` îl închide sau îl redeschide; ambele scriu id-ul și închid aplicația.
/// - `Destinatie --fise-cifre` scrie cifrele de control ale fișelor (lecții, memorie, făcute, deschise).
/// - `Destinatie --departamente-cifre` scrie, ca JSON, action planul fiecărui departament (id-urile, în ordine),
///   ca testul din cli/teste să-l compare cu `actionPlan` din reguli.mjs.
///   Merge și când ecranul Mac-ului e blocat sau captura de ecran nu e permisă.
/// - D-126: `--ecran acum` (1440 × 900) și `--ecran obiceiuri`; `--filtru '<json>'` aplică un filtru ACUM (cheile din acum.mjs);
///   `--cos [--perioada azi|saptamana|luna|toate]` deschide coșul peste ACUM; `--celebrare <id> --t <secunde>` desenează un cadru
///   din celebrarea „În vas” (fără să scrie în date).
/// - `--acum-cifre`, `--facute-cifre [--perioada p] [--de-la zi]`, `--obiceiuri-cifre`: JSON-ul din ACUM, coș și obiceiuri,
///   ca testele din cli/teste să-l compare cu acum.mjs. `--bifa-acum <id> [--anuleaza]` bifează ca în ACUM (și anulează imediat).
///   `--bifa-obicei <id> [--zi AAAA-LL-ZZ]` comută bifa unui obicei.
///   `--drop-acum <id> [--anuleaza]` și `--amana-acum <id> [--anuleaza]`: Drop și „+1 săpt”, ca `dest renunta` / `dest amana`;
///   cu `--ecran acum --captura <png>`, ecranul de după, cu toast-ul. `--hover <id>` desenează rândul cu acțiunile la vedere; `--derulat <id>` derulează lista la rând (ancora 0,4, ca după „+1 săpt”).
///   `--toast-actualizare` desenează toast-ul „Versiune nouă · Repornește”.
/// - Lunile vechi (Luni.swift): `--luna-obiceiuri AAAA-LL` (cu `--ecran obiceiuri`, și cu `--latime <pt>`) și `--luna-sala AAAA-LL`
///   (cu `--ecran sala` sau `--ecran personal`) aleg luna, ca săgețile; `--obiceiuri-luna-cifre` și `--sala-luna-cifre` scriu, ca JSON,
///   titlul, săgețile (luna, tooltipul, capătul) și săptămânile.
/// - I-041 „Unul câte unul”: `--ecran unul --captura <png>` și cifrele / scrierile din ProbaUnul.swift.
/// - 2026-12-19: `--ecran destinatie` desenează pagina nouă de pe ⌘3 (viziune și misiune + obiectivele) când destinatie.json
///   are obiective_noi (cu banda strategiilor jos, dacă are și strategii), pe toată fereastra (`--latime`/`--inaltime`, implicit 1440 × 900, cu bara de sus); `--obiectiv-nou <nr>`
///   desenează obiectivul acela cu conturul de „tocmai adăugat”; DESTINATIE_CADRU=<secunde> alege un cadru din intrare.
///   `--ecran arii` desenează ecranul vechi (⌥⌘3).
/// - `--actualizare-cifre '<json>'`: regula repornirii pentru versiunea nouă (Actualizare.decide), pe o listă de cazuri.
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
    static func valoare(_ k: String) -> String? { args.firstIndex(of: k).flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } }
    static var mod: FacuteDep.Mod {
        switch valoare("--mod") { case "mai-tarziu": .maiTarziu; case "in-asteptare": .inAsteptare; default: .facute }
    }
    static var personal: Bool { ecran == "personal" || (lista?.hasPrefix("personal") ?? false) }
    static var ceruta: Bool {
        args.contains("--exporta") || args.contains("--fise-cifre") || args.contains("--departamente-cifre")
            || args.contains("--adauga-personal") || args.contains("--bifa-personal") || captura != nil
            || args.contains("--acum-cifre") || args.contains("--facute-cifre") || args.contains("--obiceiuri-cifre")
            || args.contains("--bifa-acum") || args.contains("--bifa-obicei")
            || args.contains("--drop-acum") || args.contains("--amana-acum") || args.contains("--actualizare-cifre")
            || args.contains("--nutritie-cifre") || args.contains("--nutritie-luna-cifre")
            || args.contains("--obiceiuri-luna-cifre") || args.contains("--sala-luna-cifre") || ProbaUnul.ceruta
    }

    /// Rularea fără ecran pornește o singură dată (din fereastră sau, dacă fereastra nu apare, din init-ul aplicației).
    @MainActor static var pornit = false

    @MainActor
    static func dacaECeruta(store: Store, nav: Nav) async {
        if ProbaLive.activ { await ProbaLive.ruleaza(store: store, nav: nav); return }
        guard ceruta, !pornit else { return }
        pornit = true
        // Doar starea fișei; ecranul nu se schimbă (schimbarea ecranului închide fișa).
        nav.fisa = fisa
        nav.vedere = fisaVedere
        nav.echipa = departamente || (lista != nil && !personal) ? .departamente : .oameni
        nav.facute = lista.map { FacuteDep(dep: $0, luna: ProcessInfo.processInfo.environment["DESTINATIE_LUNA"] ?? store.lunaCurenta, mod: mod) }
        nav.adauga = valoare("--adauga")
        nav.hoverTest = valoare("--hover")
        nav.ziNutritie = valoare("--zi-nutritie")
        if valoare("--vedere-nutritie") == "luna" { nav.vedereNutritie = .luna }
        nav.lunaNutritie = valoare("--luna-nutritie")
        if let m = valoare("--masura-luna").flatMap(MasuraLuna.init(rawValue:)) { nav.masuraLuna = m }
        nav.raft = valoare("--raft")
        nav.lunaObiceiuri = valoare("--luna-obiceiuri")
        nav.lunaSala = valoare("--luna-sala")
        if let j = valoare("--filtru") {
            do { nav.filtru = try JSONDecoder().decode(Filtru.self, from: Data(j.utf8)) }
            catch { FileHandle.standardError.write("EROARE --filtru: \(error)\n".data(using: .utf8)!) }
        }
        nav.cos = args.contains("--cos")
        if let p = valoare("--perioada") { nav.perioadaCos = p }
        if ProbaAcum.ruleaza(store: store, nav: nav) {
        } else if ProbaUnul.ruleaza(store: store, nav: nav) {
        } else if let cale = captura, ecran == "unul" {
            UnulCaptura.captura(store: store, nav: nav, cale: cale)
        } else if let text = valoare("--adauga-personal") {
            do {
                let id = try Scrieri.adaugaPersonal(folder: store.folder, repo: store.repo, text: text, arie: valoare("--arie"),
                                                    termen: valoare("--termen"), azi: store.aziText)
                FileHandle.standardOutput.write("\(id)\n".data(using: .utf8)!)
            } catch { FileHandle.standardError.write("EROARE \(error)\n".data(using: .utf8)!) }
        } else if let id = valoare("--bifa-personal") {
            do {
                try Scrieri.bifaPersonal(folder: store.folder, id: id, gata: !args.contains("--redeschide"), azi: store.aziText)
                FileHandle.standardOutput.write("\(id)\n".data(using: .utf8)!)
            } catch { FileHandle.standardError.write("EROARE \(error)\n".data(using: .utf8)!) }
        } else if args.contains("--departamente-cifre") {
            // action planul și ce s-a închis în luna curentă (DESTINATIE_LUNA alege alta), pe motiv
            struct Cifre: Encodable {
                var action_plan: [String: [String]] = [:]; var inchise: [String: [String: [String]]] = [:]
                var personal: [String: [String]] = [:]; var inchise_personal: [String: [String: [String]]] = [:]
                var mai_tarziu: [String: [String]] = [:]; var in_asteptare: [String: [String]] = [:]
            }
            var d = Cifre()
            let luna = ProcessInfo.processInfo.environment["DESTINATIE_LUNA"] ?? store.lunaCurenta
            for dep in store.departamente?.departamente ?? [] {
                d.action_plan[dep.id] = store.actionPlan(dep.id).map(\.pas.id)
                d.inchise[dep.id] = Dictionary(grouping: store.inchise(dep.id, luna: luna), by: \.motiv).mapValues { $0.map(\.pas.id) }
            }
            for a in PersonalContinut.arii {
                d.personal[a] = store.actionPlanPersonal(a).map(\.pas.id)
                d.inchise_personal[a] = Dictionary(grouping: store.inchiseOricare("personal:\(a)", luna: luna), by: \.motiv).mapValues { $0.map(\.pas.id) }
            }
            for dep in (store.departamente?.departamente ?? []).map(\.id) + ["personal"] {
                d.mai_tarziu[dep] = store.externeLista(dep, stare: "mai târziu").map(\.id)
                d.in_asteptare[dep] = store.externeLista(dep, stare: "în așteptare").map(\.id)
            }
            let e = JSONEncoder()
            e.outputFormatting = [.sortedKeys]
            FileHandle.standardOutput.write((try? e.encode(d)) ?? Data())
            FileHandle.standardOutput.write("\n".data(using: .utf8)!)
        } else if args.contains("--nutritie-cifre") {
            // Bilanțul fiecărei zile din nutritie/zile (spec 10: + = peste țintă; sportul scade din mâncat), punctajul, cele două bare
            // din săptămână (în puncte; bare_help = textul de la .help) și textele blocului Calorii, pentru cli/teste/nutritie.test.mjs.
            struct Z: Encodable {
                var data: String; var tinta_kcal, kcal_sport, kcal_nete, total_kcal: Double
                var bilant_kcal, bilant_sat: Double?; var punctaj: Int?
                var calorii_text: String?; var randuri_calorii: [String]?; var accesibilitate_calorii: String
                var bara_kcal, bara_sat: Double?; var bare_help: String?
            }
            let e = JSONEncoder(); e.outputFormatting = [.sortedKeys]
            let zile = store.zileNutritie.map { z in
                Z(data: z.data, tinta_kcal: z.tintaKcal, kcal_sport: z.kcalSport, kcal_nete: z.kcalNete, total_kcal: z.totalKcal,
                  bilant_kcal: z.bilantKcal, bilant_sat: z.bilantSat, punctaj: z.punctaj,
                  calorii_text: z.bilantKcalText, randuri_calorii: z.randuriCalorii?.map { $0.map(\.0).joined() },
                  accesibilitate_calorii: z.accesibilitateCalorii,
                  bara_kcal: z.bare?.kcal, bara_sat: z.bare?.sat, bare_help: z.bareText.map { "\($0.kcal) · \($0.sat)" })
            }
            FileHandle.standardOutput.write(((try? e.encode(zile)) ?? Data()) + Data("\n".utf8))
        } else if args.contains("--nutritie-luna-cifre") {
            // Vederea lunii pe fiecare măsură (spec 10), ca în comutator: cifra fiecărei zile, suma pe săptămâni și pe lună,
            // zilele pe minus / pe plus. `--luna-nutritie AAAA-LL` alege luna (implicit luna curentă).
            struct Zi: Encodable { var data: String; var valoare: Double?; var text: String? }
            struct Sapt: Encodable { var de_la, la: String; var suma: Double?; var text: String? }
            struct M: Encodable {
                var masura, eticheta: String; var suma: Double?; var suma_text: String?; var zile_minus, zile_plus: Int
                var saptamani: [Sapt]; var zile: [Zi]
            }
            let l = valoare("--luna-nutritie") ?? store.lunaCurenta
            let zl = Nutritie.zileLuna(l)
            let e = JSONEncoder(); e.outputFormatting = [.sortedKeys]
            let out = MasuraLuna.allCases.map { m in
                let s = store.suma(zile: zl, masura: m), pm = store.zilePlusMinus(zl, m)
                return M(masura: m.rawValue, eticheta: m.eticheta, suma: s, suma_text: s.map { m.text($0) + m.unitate },
                         zile_minus: pm.minus, zile_plus: pm.plus,
                         saptamani: Nutritie.randuriLuna(l).map { r in
                             let v = store.suma(zile: r, masura: m)
                             return Sapt(de_la: r[0], la: r[6], suma: v, text: v.map(m.text))
                         },
                         zile: zl.map { d in let v = store.valoareNutritie(d, m); return Zi(data: d, valoare: v, text: v.map(m.text)) })
            }
            FileHandle.standardOutput.write(((try? e.encode(out)) ?? Data()) + Data("\n".utf8))
        } else if args.contains("--actualizare-cifre") {
            // Regula repornirii (Actualizare.decide), pe cazurile din cli/teste/actualizare.test.mjs: un JSON pe rând.
            struct Caz: Codable { var noua, toast, text, foaie, primPlan: Bool; var atinsa: Double; var decizie: String? }
            let intrare = (try? JSONDecoder().decode([Caz].self, from: Data((valoare("--actualizare-cifre") ?? "[]").utf8))) ?? []
            let e = JSONEncoder(); e.outputFormatting = [.sortedKeys]
            for var c in intrare {
                switch Actualizare.decide(noua: c.noua, toastAnulare: c.toast, scrieText: c.text, foaie: c.foaie, inPrimPlan: c.primPlan, atinsaAcum: c.atinsa) {
                case .nimic: c.decizie = "nimic"
                case .reporneste: c.decizie = "reporneste"
                case .asteapta(let m): c.decizie = "asteapta: \(m)"
                }
                FileHandle.standardOutput.write(((try? e.encode(c)) ?? Data()) + Data("\n".utf8))
            }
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
        } else if let cale = captura, ecran == "acum" || ecran == "obiceiuri" {
            ProbaAcum.captura(store: store, nav: nav, cale: cale)
        } else if let cale = captura {
            if ecran == "destinatie" { nav.ecran = .destinatie }   // pastila „Destinație” aprinsă în bara din captură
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
                } else if lista != nil, personal {
                    // panoul unei arii peste Personal (1440 × 860)
                    ZStack(alignment: .topLeading) {
                        Fundal()
                        PersonalContinut().frame(width: 1440).frame(height: 860, alignment: .top).clipped().blur(radius: 6)
                        FacuteStrat(marime: CGSize(width: 1440, height: 860))
                    }
                    .frame(width: 1440, height: 860).clipped()
                    .environment(\.inCaptura, true)
                } else if ecran == "sala" {
                    // doar cardul „La sală”, cu marginile paginii Personal (lățimea = --latime, implicit 1440)
                    Sala().padding(.horizontal, 40).padding(.vertical, 30)
                        .frame(width: CGFloat(Double(valoare("--latime") ?? "") ?? 1440), alignment: .topLeading)
                        .background(Fundal())
                } else if personal {
                    PersonalContinut().frame(width: CGFloat(Double(valoare("--latime") ?? "") ?? 1440)).frame(minHeight: 860, alignment: .top)
                        .background(Fundal())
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
                } else if ecran == "destinatie", store.destinatie?.obiective_noi != nil {
                    // ⌘3 nou (viziunea și obiectivele): fereastra întreagă, cu bara de sus de 52 pt, ca schița Ioanei
                    let w = CGFloat(Double(valoare("--latime") ?? "") ?? 1440), h = CGFloat(Double(valoare("--inaltime") ?? "") ?? 900)
                    // ca în fereastră: cerul planșei trece și sub bara de sus (ImageRenderer nu desenează margini sigure)
                    VStack(spacing: 0) {
                        Comutator().frame(height: 52)
                        ObiectiveView().frame(width: w, height: h - 52)
                    }
                    .frame(width: w, height: h)
                    .background {
                        Canvas { c, size in
                            ScenaOrizont.cer(&c, CGRect(x: 0, y: -52, width: size.width, height: size.height), dy: 52,
                                             sx: w / Plansa.latime, sy: Plansa.scaraY(h - 52, strategii: store.destinatie?.obiective_noi?.strategii != nil),
                                             zori: ScenaOrizont.zori(ObiectiveView.tFix ?? ObiectiveView.final))
                        }
                    }
                    .environment(\.inCaptura, true)
                } else {
                    // ecranul vechi (⌥⌘3 „Ariile și procentele”, sau ⌘3 fără obiective_noi): --ecran arii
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
