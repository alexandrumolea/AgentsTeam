import SwiftUI
import AppKit

/// Ecranul 1 (⌘1): ACUM (D-126). Ședința de dimineață în stânga, toți pașii lunii în ordine în dreapta, cu filtre, bifă,
/// celebrarea „În vas” și coșul. Logica: Acum.swift (Radu); designul: team/ioana/documente/destinatie-acum-v1.md.
struct AcumView: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @State private var cel = Celebrare()

    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .topLeading) {
                AcumContinut(cel: cel)
                    .blur(radius: nav.cos ? 6 : 0)
                    .allowsHitTesting(!nav.cos)
                    .accessibilityHidden(nav.cos)
                StratPicaturi(cel: cel)
                if nav.cos { CosStrat(marime: g.size, cel: cel) }
            }
            .overlay(alignment: .bottom) {
                if let t = nav.toast, !nav.cos { ToastAcumView(t: t).padding(.bottom, 26).transition(.move(edge: .bottom).combined(with: .opacity)) }
            }
            .animation(.easeOut(duration: 0.22), value: nav.toast)
            .coordinateSpace(.named("acum"))
        }
        .onAppear { nav.sedintaNoua(store.azi?.data == store.aziText ? store.azi?.sedinta : nil) }
        .onChange(of: store.azi?.sedinta) { _, s in nav.sedintaNoua(store.azi?.data == store.aziText ? s : nil) }
    }
}

/// Conținutul, separat de ScrollView-uri ca să-l poată desena și captura fără ecran.
struct AcumContinut: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.inCaptura) private var captura
    var cel: Celebrare

    var body: some View {
        let el = store.elemente()
        let r = store.acum(nav.filtru, elemente: el)
        VStack(alignment: .leading, spacing: 0) {
            Orizont()
            HStack(alignment: .top, spacing: 24) {
                AntetAcum(rezultat: r, elemente: el).frame(maxWidth: .infinity, alignment: .leading)
                CardVas(elemente: el, cel: cel).frame(width: 384)
            }
            .padding(.horizontal, 28).padding(.top, 18)
            ScrollViewReader { proxy in
                HStack(alignment: .top, spacing: 22) {
                    PanouSedinta(rezultat: r, proxy: proxy).frame(width: 468)
                    ListaLunii(rezultat: r, elemente: el, cel: cel)
                }
                .padding(.horizontal, 28).padding(.top, 18).padding(.bottom, 20)
            }
        }
    }
}

/// „Lăsat · Anulează”, „Mutat în săptămâna 14–18 dec · Anulează”: jos, pe mijloc, câteva secunde.
struct ToastAcumView: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var t: Nav.ToastAcum

    var body: some View {
        ToastCapsula(text: t.text, buton: "Anulează", scurtatura: "⌘Z") {
            withAnimation(.spring(response: 0.4, dampingFraction: 0.88)) { _ = try? nav.anuleaza(t.anulare, store: store) }
            AccessibilityNotification.Announcement("Anulat").post()
        }
    }
}

/// Capsula toast-urilor (Ioana, D-126): „<text> · <buton> <scurtătura>”. O folosesc „Lăsat · Anulează” și „Versiune nouă · Repornește”.
struct ToastCapsula: View {
    var text: String
    var buton: String
    var scurtatura: String? = nil
    var actiune: () -> Void

    var body: some View {
        HStack(spacing: 12) {
            Text(text).font(F.inter(17, 550)).foregroundStyle(C.text).lineLimit(1)
            Text("·").font(F.inter(17)).foregroundStyle(C.muted)
            Button(action: actiune) {
                HStack(spacing: 6) {
                    Text(buton).font(F.inter(17, 650)).foregroundStyle(C.pro)
                    if let scurtatura { Text(scurtatura).font(F.inter(14)).foregroundStyle(C.muted) }
                }
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, 22).frame(height: 50)
        .background(Capsule().fill(.white.opacity(0.96)))
        .background(.ultraThinMaterial, in: Capsule())
        .overlay(Capsule().strokeBorder(C.linie))
        .shadow(color: .black.opacity(0.12), radius: 20, y: 8)
        .accessibilityElement(children: .contain)
    }
}

// MARK: - Antetul: ziua, propoziția, obiceiurile de azi

struct AntetAcum: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var rezultat: RezultatAcum
    var elemente: [Element]

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 14) { Lab(text: "Acum · \(Zile.ziua(store.aziText))"); ComutatorFata() }
            Text(propozitie).font(F.sora(40, 300)).foregroundStyle(C.text).lineLimit(2).minimumScaleFactor(0.8)
                .fixedSize(horizontal: false, vertical: true)
            RandObiceiuri().padding(.top, 6)
        }
    }

    /// „Ai N pași din ședință azi. Primul: <titlu scurt>.” (Ioana, 2.1)
    private var propozitie: String {
        let dinSedinta = elemente.filter { $0.sedinta != nil }.sorted { ($0.sedinta ?? 0) < ($1.sedinta ?? 0) }
        let deschisi = dinSedinta.filter { $0.stare != "gata" && $0.alexFacut == nil }
        if dinSedinta.isEmpty { return "Azi e liber în listă. Ce alegi?" }
        if deschisi.isEmpty {
            let n = dinSedinta.count
            return n == 1 ? "Ai făcut tot ce era din ședință. Restul are loc mâine." : "Ai făcut toți cei \(n) pași din ședință. Restul are loc mâine."
        }
        let n = deschisi.count
        let primul = AntetAcum.scurt(deschisi[0].sensibil ? "Pas de sănătate" : deschisi[0].text)
        return (n == 1 ? "Ai un pas din ședință azi" : "Ai \(n) pași din ședință azi") + ". Primul: \(primul)."
    }

    static func scurt(_ t: String) -> String {
        var s = t.components(separatedBy: ":").first ?? t
        if let i = s.firstIndex(of: "(") { s = String(s[..<i]) }
        s = s.trimmingCharacters(in: .whitespaces)
        return s.count > 48 ? String(s.prefix(46)).trimmingCharacters(in: .whitespaces) + "…" : s
    }
}

/// „Obiceiuri azi”: o capsulă pe obicei, cu bifa rotundă și momentul propus de ședință. Aceeași bifă ca în tab-ul Obiceiuri.
struct RandObiceiuri: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var puls: String?

    var body: some View {
        let lista = store.listaObiceiuri
        let ascuns = !nav.filtru.categorie.isEmpty && !nav.filtru.categorie.contains("personal")
            || !nav.filtru.arie.isEmpty && !lista.contains { nav.filtru.arie.contains($0.arie ?? "P4") }
        if !lista.isEmpty && !ascuns {
            let facute = lista.filter { store.bifeObicei($0.id).zile.contains(store.aziText) }.count
            HStack(spacing: 10) {
                Lab(text: "Obiceiuri azi").fixedSize()
                ForEach(lista) { o in capsula(o) }
                Button { nav.ecran = .obiceiuri } label: {
                    Text("\(facute) din \(lista.count) ›").font(F.inter(16)).foregroundStyle(C.muted).fixedSize()
                }
                .buttonStyle(.plain).help("Tab-ul Obiceiuri (⌘2)")
            }
        }
    }

    private func capsula(_ o: Obicei) -> some View {
        let facut = store.bifeObicei(o.id).zile.contains(store.aziText)
        let m = store.moment(o.id)?.moment
        return Button { comuta(o) } label: {
            HStack(spacing: 8) {
                BifaRotunda(bifat: facut, marime: 24)
                Text(RandObiceiuri.scurt(o.titlu)).font(F.inter(16, 550)).foregroundStyle(C.text).lineLimit(1)
                if let m { Text(m).font(F.inter(16)).monospacedDigit().foregroundStyle(facut ? C.perText : C.muted) }
            }
            .padding(.leading, 6).padding(.trailing, 14).padding(.vertical, 5)
            .background(Capsule().fill(.white.opacity(0.9)))
            .overlay(Capsule().strokeBorder(C.per.opacity(0.35), lineWidth: 1))
            .scaleEffect(puls == o.id ? 1.06 : 1)
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .help(o.facut_inseamna.map { "Făcut înseamnă: \($0)" } ?? o.titlu)
        .accessibilityLabel(facut ? "\(o.titlu), făcut azi" : "Marchează ca făcut: \(o.titlu)")
    }

    private func comuta(_ o: Obicei) {
        try? store.comutaObicei(o.id)
        guard !reduceMotion else { return }
        withAnimation(.easeOut(duration: 0.2)) { puls = o.id }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { withAnimation(.easeIn(duration: 0.2)) { puls = nil } }
    }

    /// „Comunicarea ideilor specifice, online și cu alții” → „Comunicarea ideilor”.
    static func scurt(_ t: String) -> String {
        let c = t.components(separatedBy: ",").first ?? t
        let w = c.split(separator: " ")
        return w.count > 2 && c.count > 22 ? w.prefix(2).joined(separator: " ") : c
    }
}

/// Bifa rotundă a obiceiurilor (C.per).
struct BifaRotunda: View {
    var bifat: Bool
    var marime: CGFloat
    var body: some View {
        ZStack {
            Circle().fill(bifat ? C.per : .white)
            Circle().strokeBorder(bifat ? C.per : C.per.opacity(0.7), lineWidth: 1.5)
            if bifat {
                Image(systemName: "checkmark").font(.system(size: marime * 0.42, weight: .bold)).foregroundStyle(.white)
            }
        }
        .frame(width: marime, height: marime)
        .background { if bifat { Circle().fill(C.per.opacity(0.18)).padding(-marime * 0.12) } }
    }
}

// MARK: - Cardul Vas

struct CardVas: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var elemente: [Element]
    var cel: Celebrare

    var body: some View {
        // Vasul arată luna; filtrul rapid „Azi” și perioada nu-l golesc dimineața (doar celelalte filtre se aplică).
        var f = nav.filtru; f.azi = false; f.perioada = nil
        let c = store.facute(f, perioada: "luna", elemente: elemente)
        let azi = store.facute(f, perioada: "azi", elemente: elemente).total
        let (fr, tot) = CardVas.fractii(store: store, filtru: nav.filtru, elemente: elemente)
        var arata = fr
        var numar = c.total
        if let t = cel.testT, t >= Celebrare.umplere + Celebrare.zbor, let e = elemente.first(where: { $0.id == cel.testId }) {
            // cadrul de test: pasul „a intrat” în vas (datele nu se schimbă)
            let p = 1 / Double(tot)
            switch e.categorie { case "personal": arata.1 += p; case "administrativ": arata.2 += p; default: arata.0 += p }
            numar += 1
        } else if let v = cel.nivelVechi { arata = v; numar = c.total - cel.inZbor }
        let luna = Zile.luniLungi[(Int(store.lunaCurenta.suffix(2)) ?? 1) - 1]
        return Button { nav.cos = true } label: {
            HStack(spacing: 18) {
                VasViu(fr: arata, cel: cel, diametru: 84).fixedSize()
                    .background(Cadru(id: "vas"))
                VStack(alignment: .leading, spacing: 6) {
                    HStack(alignment: .firstTextBaseline, spacing: 10) {
                        Text("\(numar)").font(F.sora(52, 250)).monospacedDigit().foregroundStyle(C.pro).fixedSize()
                            .contentTransition(reduceMotion ? .identity : .numericText(value: Double(numar)))
                        Text("făcute în \(luna)").font(F.inter(16)).foregroundStyle(C.text).lineLimit(1).fixedSize()
                    }
                    HStack(spacing: 9) {
                        punct(C.pro, "\(c.profesional) prof.")
                        punct(C.per, "\(c.personal) pers.")
                        punct(C.lavanda, "\(c.administrativ) admin.")
                    }
                    HStack(spacing: 14) {
                        Text("azi: \(azi)"); Text("tu: \(c.tu)")
                        if let d = cel.deblocat, Date().timeIntervalSince(d) < 2.2 {
                            Text("+1 deblocat").foregroundStyle(C.atentie).transition(.opacity)
                        }
                        Text("Coșul ›").font(F.inter(16, 600)).foregroundStyle(C.pro)
                    }
                    .font(F.inter(16)).foregroundStyle(C.muted)
                }
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 24).padding(.vertical, 18)
            .background(RoundedRectangle(cornerRadius: 28).fill(.white.opacity(0.93)))
            .background(.ultraThinMaterial, in: .rect(cornerRadius: 28))
            .overlay(RoundedRectangle(cornerRadius: 28).strokeBorder(.white.opacity(0.8)))
            .overlay { if cel.aterizare.map({ Date().timeIntervalSince($0) < 0.6 }) ?? false {
                RoundedRectangle(cornerRadius: 28).fill(C.piersica.opacity(0.22)).allowsHitTesting(false)
            } }
            .shadow(color: .black.opacity(0.05), radius: 14, y: 5)
            .contentShape(RoundedRectangle(cornerRadius: 28))
        }
        .buttonStyle(.plain)
        .help("Coșul (⌘B)")
        .accessibilityLabel("\(c.total) făcute în \(luna): \(c.profesional) profesionale, \(c.personal) personale, \(c.administrativ) administrative. Deschide coșul.")
    }

    /// Umplerea vasului: făcute în lună / (făcute + deschise), pe categorii; filtrul „Azi” și perioada nu se aplică.
    static func fractii(store: Store, filtru: Filtru, elemente: [Element]? = nil) -> ((Double, Double, Double), Int) {
        var f = filtru; f.azi = false; f.perioada = nil
        let el = elemente ?? store.elemente()
        let c = store.facute(f, perioada: "luna", elemente: el)
        let tot = max(1, c.total + store.acum(f, elemente: el).deschise)
        return ((Double(c.profesional) / Double(tot), Double(c.personal) / Double(tot), Double(c.administrativ) / Double(tot)), tot)
    }

    private func punct(_ c: Color, _ t: String) -> some View {
        HStack(spacing: 5) { RoundedRectangle(cornerRadius: 3).fill(c).frame(width: 11, height: 11); Text(t).font(F.inter(15)).foregroundStyle(C.text).fixedSize() }
    }
}

/// Vasul cu valul de după aterizare (se stinge în 0,5 s).
struct VasViu: View {
    var fr: (Double, Double, Double)
    var cel: Celebrare
    var diametru: CGFloat
    var body: some View {
        if let t = cel.testT {
            let dt = t - (Celebrare.umplere + Celebrare.zbor)
            Vas(profesional: fr.0, personal: fr.1, administrativ: fr.2, diametru: diametru,
                val: dt >= 0 ? max(0, 1 - dt / Celebrare.val) : 0, faza: t * 9)
        } else if let a = cel.aterizare, Date().timeIntervalSince(a) < Celebrare.val + 0.1 {
            TimelineView(.animation) { tl in
                let dt = tl.date.timeIntervalSince(a)
                Vas(profesional: fr.0, personal: fr.1, administrativ: fr.2, diametru: diametru,
                    val: max(0, 1 - dt / Celebrare.val), faza: dt * 9)
            }
        } else {
            Vas(profesional: fr.0, personal: fr.1, administrativ: fr.2, diametru: diametru)
        }
    }
}

// MARK: - Avatarul owner-ului

struct Avatar: View {
    @Environment(Store.self) private var store
    var owner: String?
    var nume: String?
    var marime: CGFloat = 24

    var body: some View {
        let (fundal, inchis) = culoare
        Text(String((nume ?? owner ?? "?").prefix(1)).uppercased())
            .font(F.inter(marime * 0.5, 700))
            .foregroundStyle(inchis ? .white : C.text)
            .frame(width: marime, height: marime)
            .background(Circle().fill(fundal))
            .accessibilityHidden(true)
    }

    private var culoare: (Color, Bool) {
        guard let o = owner else { return (C.text.opacity(0.12), false) }
        if o == "alex" || o == "alex+andreea" { return (Color(hex: 0x8A4A14), true) }
        if o == "andreea" { return (C.piersica, false) }
        let d = store.echipa.departamentDe[o] ?? ""
        return (C.departament(d), d == "product")
    }
}

extension Element {
    /// Numele afișat al owner-ului: board-urile pun uneori slug-ul („alex”); îl scriem cu majusculă.
    var numeOwner: String {
        guard let n = ownerNume ?? owner else { return "de clasificat" }
        return n == owner ? n.prefix(1).uppercased() + n.dropFirst() : n
    }
}

extension Store {
    /// Numele unui departament pentru filtre și coș: ECHIPA.md, apoi departamente.json, apoi id-ul frumos scris.
    func numeDepartament(_ id: String) -> String {
        if id == "personal" { return "Personal" }
        if id == "fara" { return "Coordonare" }
        if let n = echipa.departament(id)?.nume { return n }
        if let n = departamente?.departamente.first(where: { $0.id == id })?.nume { return n }
        if id == "the-wise" { return "The Wise" }
        return id.split(separator: "-").map { $0.prefix(1).uppercased() + $0.dropFirst() }.joined(separator: " ")
    }
}
