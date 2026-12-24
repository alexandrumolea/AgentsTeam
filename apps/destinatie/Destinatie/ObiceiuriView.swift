import SwiftUI

/// Ecranul 2 (⌘2): Obiceiuri (D-126; Radu secțiunea 7, Ioana secțiunea 7). Ritmul, nu perfecțiunea: fără roșu,
/// fără „ai ratat”, fără cifre care scad. Bifa e aceeași ca în rândul „Obiceiuri azi” din ACUM.
struct ObiceiuriView: View {
    @Environment(\.inCaptura) private var captura
    var body: some View {
        if captura { ObiceiuriContinut() }
        else { ScrollView { ObiceiuriContinut() } }
    }
}

struct ObiceiuriContinut: View {
    @Environment(Store.self) private var store

    var body: some View {
        let lista = store.listaObiceiuri
        VStack(alignment: .leading, spacing: 22) {
            VStack(alignment: .leading, spacing: 10) {
                Lab(text: "Obiceiuri · \(Zile.ziua(store.aziText))")
                Text(propozitie(lista.count)).font(F.sora(40, 300)).foregroundStyle(C.text)
            }
            if lista.isEmpty {
                Text("Nu ai obiceiuri încă. Le pui în departamente.json, la personal.obiceiuri, împreună cu Suzy.")
                    .font(F.inter(18)).foregroundStyle(C.muted)
            } else {
                HStack(alignment: .top, spacing: 20) {
                    ForEach(lista) { o in CardObicei(o: o).frame(maxWidth: .infinity) }
                }
                CalendarObiceiuri(lista: lista)
            }
        }
        .padding(.horizontal, 28).padding(.top, 18).padding(.bottom, 28)
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func propozitie(_ n: Int) -> String {
        let nr = ["Niciun obicei", "Un obicei", "Două obiceiuri", "Trei obiceiuri", "Patru obiceiuri", "Cinci obiceiuri"]
        return n < nr.count ? "\(nr[n]). Contează ritmul, nu perfecțiunea." : "\(n) obiceiuri. Contează ritmul, nu perfecțiunea."
    }
}

struct CardObicei: View {
    @Environment(Store.self) private var store
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var o: Obicei
    @State private var puls = false

    var body: some View {
        let r = store.ritm(o)
        let m = store.moment(o.id)
        VStack(alignment: .leading, spacing: 16) {
            HStack(alignment: .top, spacing: 14) {
                Button { comuta() } label: { BifaRotunda(bifat: r.azi, marime: 44).scaleEffect(puls ? 1.06 : 1) }
                    .buttonStyle(.plain)
                    .accessibilityLabel(r.azi ? "\(o.titlu), făcut azi" : "Marchează ca făcut: \(o.titlu)")
                VStack(alignment: .leading, spacing: 6) {
                    HStack(alignment: .firstTextBaseline) {
                        Text(o.titlu).font(F.sora(24, 350)).foregroundStyle(C.text).fixedSize(horizontal: false, vertical: true)
                        Spacer(minLength: 6)
                        Chip(id: o.arie ?? "P4")
                    }
                    Text(linieMoment(r.azi, m)).font(F.inter(16)).foregroundStyle(r.azi ? C.perText : C.muted)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
            if let f = o.facut_inseamna {
                VStack(alignment: .leading, spacing: 5) {
                    HStack {
                        Lab(text: "Făcut înseamnă")
                        if o.confirmat != true { Text("de confirmat cu tine").font(F.inter(14, 550)).foregroundStyle(C.atentie) }
                    }
                    Text(f).font(F.inter(17)).foregroundStyle(C.text).fixedSize(horizontal: false, vertical: true)
                }
                .padding(12).frame(maxWidth: .infinity, alignment: .leading)
                .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(C.per.opacity(0.5), style: StrokeStyle(lineWidth: 1.2, dash: [4, 4])))
            }
            HStack(spacing: 10) {
                ForEach(r.ultimele7, id: \.zi) { z in
                    VStack(spacing: 5) {
                        PunctBifabil(id: o.id, titlu: o.titlu, zi: z.zi, facut: z.facut, pauza: z.pauza, marime: 22)
                        Text(litera(z.zi)).font(F.inter(13)).foregroundStyle(C.muted)
                    }
                }
            }
            VStack(alignment: .leading, spacing: 3) {
                Text("**\(r.din) din \(r.zile)** zile, în ultima săptămână").font(F.inter(18)).foregroundStyle(C.text)
                HStack(spacing: 14) {
                    Text("\(r.total) de la început")
                    if r.serie >= 3 { Text("\(r.serie) zile la rând") }
                }
                .font(F.inter(16)).foregroundStyle(C.muted)
            }
        }
        .padding(24)
        .frame(maxWidth: .infinity, alignment: .topLeading)
        .background(RoundedRectangle(cornerRadius: 28).fill(.white.opacity(0.93)))
        .background(.ultraThinMaterial, in: .rect(cornerRadius: 28))
        .overlay(RoundedRectangle(cornerRadius: 28).strokeBorder(.white.opacity(0.8)))
        .shadow(color: .black.opacity(0.05), radius: 14, y: 5)
    }

    private func linieMoment(_ facut: Bool, _ m: MomentObicei?) -> String {
        if facut { return "Făcut azi." }
        guard let m, let ora = m.moment else { return "Azi, când îți potrivești." }
        var t = "Azi, \(ora)"
        if let d = m.durata_min { t += ", \(d) min" }
        t += " · " + (m.nota ?? "propus de ședință")
        return t
    }

    private func litera(_ zi: String) -> String {
        guard let d = Store.fmt.date(from: zi) else { return "" }
        let w = Calendar(identifier: .gregorian).component(.weekday, from: d)
        return ["D", "L", "M", "M", "J", "V", "S"][w - 1]
    }

    private func comuta() {
        try? store.comutaObicei(o.id)
        guard !reduceMotion else { return }
        withAnimation(.easeOut(duration: 0.2)) { puls = true }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { withAnimation(.easeIn(duration: 0.2)) { puls = false } }
    }
}

/// Un punct de zi: plin = făcut, gol = nu, hașurat = pauză; azi încercuit; viitorul palid.
struct PunctZi: View {
    var facut: Bool
    var pauza: Bool
    var azi: Bool
    var viitor: Bool
    var marime: CGFloat
    var body: some View {
        ZStack {
            if pauza {
                Circle().fill(C.text.opacity(0.04))
                Canvas { ctx, s in
                    var x: CGFloat = -s.height
                    while x < s.width {
                        var p = Path(); p.move(to: CGPoint(x: x, y: s.height)); p.addLine(to: CGPoint(x: x + s.height, y: 0))
                        ctx.stroke(p, with: .color(C.muted.opacity(0.45)), lineWidth: 1)
                        x += 4
                    }
                }
                .clipShape(Circle())
            } else if facut {
                Circle().fill(C.per)
            } else {
                Circle().strokeBorder(C.per.opacity(viitor ? 0.2 : 0.55), lineWidth: 1.5)
            }
            if azi { Circle().strokeBorder(C.text, lineWidth: 1.5).padding(-4) }
        }
        .frame(width: marime, height: marime)
        .help(pauza ? "zi liberă (nu se pierde nimic)" : facut ? "făcut" : "")
    }
}

/// Punctul unei zile care se poate bifa (Alex, 18.12: „să pot bifa și pentru zilele anterioare”).
/// Azi și zilele trecute se bifează și se debifează cu un clic; viitorul și zilele libere rămân doar de privit.
struct PunctBifabil: View {
    @Environment(Store.self) private var store
    var id: String
    var titlu: String
    var zi: String
    var facut: Bool
    var pauza: Bool
    var marime: CGFloat

    var body: some View {
        let azi = zi == store.aziText
        let viitor = zi > store.aziText
        let punct = PunctZi(facut: facut, pauza: pauza, azi: azi, viitor: viitor, marime: marime)
        if viitor || pauza {
            punct
        } else {
            Button { try? store.comutaObicei(id, zi: zi) } label: { punct.contentShape(Circle()) }
                .buttonStyle(.plain)
                .help(facut ? "făcut \(eticheta) · clic ca să scoți bifa" : "clic dacă l-ai făcut \(eticheta)")
                .accessibilityLabel(facut ? "\(titlu), făcut \(eticheta)" : "Marchează ca făcut \(eticheta): \(titlu)")
        }
    }

    private var eticheta: String {
        if zi == store.aziText { return "azi" }
        if zi == ZileAcum.plus(store.aziText, -1) { return "ieri" }
        return "pe " + Zile.ziua(zi, azi: store.aziText).lowercased()
    }
}

/// Calendarul lunii: un rând pe obicei, o coloană pe zi. ‹ › merg prin lunile vechi, care se bifează la fel (Luni.swift).
struct CalendarObiceiuri: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var lista: [Obicei]

    var body: some View {
        let luna = store.lunaObiceiuri(nav.lunaObiceiuri)
        let n = zileLuna(luna)
        let zile = (1...n).map { String(format: "%@-%02d", luna, $0) }
        VStack(alignment: .leading, spacing: 18) {
            HStack(alignment: .center, spacing: 8) {
                VStack(alignment: .leading, spacing: 6) {
                    Lab(text: "Calendarul lunii")
                    Text(Zile.luna(luna, azi: store.aziText)).font(F.sora(28, 300)).foregroundStyle(C.text)
                        .lineLimit(1).accessibilityAddTraits(.isHeader)
                }
                Spacer(minLength: 16)
                SagetiLuni(n: store.navigareObiceiuri(luna)) { nav.lunaObiceiuri = $0 == store.lunaCurenta ? nil : $0 }
            }
            Grid(alignment: .leading, horizontalSpacing: 6, verticalSpacing: 10) {
                GridRow {
                    Text("").frame(width: 190)
                    ForEach(zile, id: \.self) { z in
                        Text(String(Int(z.suffix(2)) ?? 0)).font(F.inter(12)).monospacedDigit()
                            .foregroundStyle(z == store.aziText ? C.text : C.muted).frame(width: 18)
                    }
                }
                ForEach(lista) { o in
                    let b = store.bifeObicei(o.id)
                    GridRow {
                        Text(RandObiceiuri.scurt(o.titlu)).font(F.inter(16)).foregroundStyle(C.text).lineLimit(1).frame(width: 190, alignment: .leading)
                        ForEach(zile, id: \.self) { z in
                            PunctBifabil(id: o.id, titlu: o.titlu, zi: z, facut: b.zile.contains(z), pauza: b.pauze.contains(z), marime: 16)
                                .frame(width: 18)
                        }
                    }
                }
            }
            HStack(spacing: 18) {
                legenda(PunctZi(facut: true, pauza: false, azi: false, viitor: false, marime: 14), "făcut")
                legenda(PunctZi(facut: false, pauza: false, azi: false, viitor: false, marime: 14), "nu încă")
                legenda(PunctZi(facut: false, pauza: true, azi: false, viitor: false, marime: 14), "zi liberă (nu se pierde nimic)")
            }
        }
        .padding(24)
        .background(RoundedRectangle(cornerRadius: 28).fill(.white.opacity(0.93)))
        .background(.ultraThinMaterial, in: .rect(cornerRadius: 28))
        .overlay(RoundedRectangle(cornerRadius: 28).strokeBorder(.white.opacity(0.8)))
        .shadow(color: .black.opacity(0.05), radius: 14, y: 5)
    }

    private func legenda(_ p: PunctZi, _ t: String) -> some View {
        HStack(spacing: 7) { p; Text(t).font(F.inter(16)).foregroundStyle(C.muted) }
    }

    private func zileLuna(_ l: String) -> Int {
        guard let d = Store.fmt.date(from: l + "-01") else { return 30 }
        return Calendar(identifier: .gregorian).range(of: .day, in: .month, for: d)?.count ?? 30
    }
}
