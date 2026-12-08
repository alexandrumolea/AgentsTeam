import SwiftUI
import AppKit

/// Panoul Coșul (⌘B, Ioana secțiunea 6): ce s-a făcut, pe perioadă, peste ACUM. Doar ce e gata; aceleași filtre ca lista.
struct CosStrat: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.inCaptura) private var captura
    var marime: CGSize
    var cel: Celebrare

    var body: some View {
        let el = store.elemente()
        let f = store.facute(nav.filtru, perioada: nav.perioadaCos, elemente: el)
        let panou = VStack(alignment: .leading, spacing: 16) {
            antet
            BaraFiltre(rezultat: store.acum(nav.filtru, elemente: el), elemente: el, cos: true)
            HStack(alignment: .top, spacing: 28) {
                Group {
                    if captura { StangaCos(f: f, elemente: el) } else { ScrollView { StangaCos(f: f, elemente: el) } }
                }
                .frame(width: 470)
                Group {
                    if captura { ListaCos(f: f).frame(maxHeight: .infinity, alignment: .top).clipped() } else { ScrollView { ListaCos(f: f) } }
                }
                .frame(maxWidth: .infinity)
            }
            Text("Coșul arată doar ce e gata. Ce s-a renunțat sau s-a înlocuit stă în fișele departamentelor, la „Închise”.")
                .font(F.inter(15)).foregroundStyle(C.muted)
        }
        .padding(30)
        .frame(width: max(900, marime.width - 72), height: max(600, marime.height - 56), alignment: .topLeading)
        .background(RoundedRectangle(cornerRadius: 30).fill(.white.opacity(0.95)))
        .background(.ultraThinMaterial, in: .rect(cornerRadius: 30))
        .overlay(RoundedRectangle(cornerRadius: 30).strokeBorder(.white.opacity(0.9)))
        .shadow(color: .black.opacity(0.12), radius: 30, y: 12)
        ZStack {
            Color.black.opacity(0.04).onTapGesture { nav.cos = false }
            panou
        }
        .frame(width: marime.width, height: marime.height)
        .transition(.opacity)
    }

    private var antet: some View {
        HStack(alignment: .top) {
            VStack(alignment: .leading, spacing: 8) {
                Lab(text: "Coșul · doar ce e gata")
                Text("Ce s-a făcut \(numePerioada).").font(F.sora(40, 300)).foregroundStyle(C.text)
            }
            Spacer()
            HStack(spacing: 4) {
                ForEach(["azi", "saptamana", "luna", "toate"], id: \.self) { p in
                    Button { nav.perioadaCos = p } label: {
                        Text(eticheta(p)).font(F.inter(16, 550)).foregroundStyle(nav.perioadaCos == p ? .white : C.text)
                            .padding(.horizontal, 14).frame(height: 32)
                            .background(Capsule().fill(nav.perioadaCos == p ? C.text : .clear))
                            .contentShape(Capsule())
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(3).background(Capsule().fill(C.text.opacity(0.06)))
            Button { nav.cos = false } label: {
                Image(systemName: "xmark").font(.system(size: 14, weight: .semibold)).foregroundStyle(C.muted)
                    .frame(width: 32, height: 32).background(Circle().fill(C.text.opacity(0.06)))
            }
            .buttonStyle(.plain).help("Închide (Esc)").padding(.leading, 12)
        }
    }

    private var numePerioada: String {
        switch nav.perioadaCos {
        case "azi": "azi"
        case "saptamana": "săptămâna asta"
        case "toate": "de la început"
        default: "în \(Zile.luna(store.lunaCurenta).lowercased())"
        }
    }
    private func eticheta(_ p: String) -> String {
        switch p { case "azi": "Azi"; case "saptamana": "Săptămâna asta"; case "toate": "De la început"; default: Zile.luna(store.lunaCurenta) }
    }
}

/// Stânga: vasul mare, categoriile, tu / echipa / deblocate, teancul pe săptămâni, departamentele, oamenii.
struct StangaCos: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var f: Facute
    var elemente: [Element]

    var body: some View {
        let (fr, tot) = CardVas.fractii(store: store, filtru: nav.filtru, elemente: elemente)
        VStack(alignment: .leading, spacing: 22) {
            HStack(spacing: 22) {
                Vas(profesional: fr.0, personal: fr.1, administrativ: fr.2, diametru: 150)
                VStack(alignment: .leading, spacing: 4) {
                    Text("\(f.total)").font(F.sora(64, 250)).monospacedDigit().foregroundStyle(C.pro)
                    Text(nav.perioadaCos == "luna" ? "făcute din \(tot) pași ai lunii" : "făcute").font(F.inter(17)).foregroundStyle(C.text)
                }
            }
            VStack(alignment: .leading, spacing: 6) {
                categorie(C.pro, "Profesionale", f.profesional)
                categorie(C.per, "Personale", f.personal)
                categorie(C.lavanda, "Administrative", f.administrativ)
            }
            Text("\(f.tu) le-ai făcut tu · \(f.echipa) echipa · \(f.deblocate) deblocate de tine")
                .font(F.inter(16)).foregroundStyle(C.text)
            if !store.listaObiceiuri.isEmpty {
                Text("Obiceiuri: \(store.bifeLuna(store.lunaCurenta)) bife luna asta (nu intră în vas)").font(F.inter(16)).foregroundStyle(C.muted)
            }
            if nav.perioadaCos == "luna" { teanc }
            departamente
            oameni
        }
        .padding(.trailing, 6)
    }

    private func categorie(_ c: Color, _ t: String, _ n: Int) -> some View {
        HStack(spacing: 10) {
            RoundedRectangle(cornerRadius: 3).fill(c).frame(width: 12, height: 12)
            Text(t).font(F.inter(17)).foregroundStyle(C.text)
            Spacer()
            Text("\(n)").font(F.inter(17, 600)).monospacedDigit().foregroundStyle(C.text)
        }
        .frame(width: 260)
    }

    /// O coloană pe săptămână, o bară pe pas făcut; săptămânile viitoare punctate; cea curentă în C.atentie.
    private var teanc: some View {
        let Z = store.zileAcum
        let cuZi = f.elemente.filter { $0.inchis?.peZi == true }
        let fara = f.elemente.count - cuZi.count
        return VStack(alignment: .leading, spacing: 8) {
            Lab(text: "Pe săptămâni")
            HStack(alignment: .bottom, spacing: 14) {
                ForEach(Z.saptamani) { s in
                    let l = cuZi.filter { ($0.inchis?.data ?? "") >= s.de_la && ($0.inchis?.data ?? "") <= s.pana_la }
                    let viitoare = s.de_la > Z.azi
                    VStack(spacing: 2) {
                        if viitoare {
                            RoundedRectangle(cornerRadius: 3).strokeBorder(C.muted.opacity(0.4), style: StrokeStyle(lineWidth: 1, dash: [3, 3])).frame(width: 34, height: 18)
                        }
                        ForEach(Array(l.enumerated()), id: \.offset) { _, e in
                            RoundedRectangle(cornerRadius: 2).fill(Celebrare.culoare(e.categorie)).frame(width: 34, height: 6)
                        }
                        Text(s.titlu).font(F.inter(13, s.id == Z.curenta ? 650 : 400)).foregroundStyle(s.id == Z.curenta ? C.atentie : C.muted)
                            .lineLimit(1).fixedSize().padding(.top, 4)
                    }
                }
            }
            if fara > 0 { Text("≈ \(fara) fără zi exactă (închise înainte de bifa cu dată)").font(F.inter(15)).foregroundStyle(C.muted) }
        }
    }

    private var departamente: some View {
        let g = Dictionary(grouping: f.elemente, by: \.departament).mapValues(\.count).sorted { $0.value > $1.value }
        let tot = max(1, f.total)
        return VStack(alignment: .leading, spacing: 8) {
            Lab(text: "Pe departamente")
            GeometryReader { geo in
                HStack(spacing: 2) {
                    ForEach(g, id: \.key) { d in
                        Rectangle().fill(culoareDep(d.key)).frame(width: max(2, geo.size.width * CGFloat(d.value) / CGFloat(tot) - 2))
                    }
                }
                .clipShape(Capsule())
            }
            .frame(height: 12)
            FlowLayout(spacing: 12, rand: 4) {
                ForEach(g, id: \.key) { d in
                    HStack(spacing: 5) {
                        Circle().fill(culoareDep(d.key)).frame(width: 9, height: 9)
                        Text("\(numeDep(d.key)) \(d.value)").font(F.inter(15)).foregroundStyle(C.text)
                    }
                }
            }
        }
    }

    private var oameni: some View {
        let g = Dictionary(grouping: f.elemente.flatMap(\.owneri), by: { $0 }).mapValues(\.count).sorted { $0.value != $1.value ? $0.value > $1.value : $0.key < $1.key }
        let max0 = g.first?.value ?? 1
        return VStack(alignment: .leading, spacing: 8) {
            Lab(text: "Pe oameni")
            LazyVGrid(columns: [GridItem(.flexible(), spacing: 18), GridItem(.flexible())], alignment: .leading, spacing: 8) {
                ForEach(g, id: \.key) { o in
                    HStack(spacing: 7) {
                        Avatar(owner: o.key, nume: nume(o.key), marime: 20)
                        Text(nume(o.key)).font(F.inter(15)).foregroundStyle(C.text).lineLimit(1).frame(width: 70, alignment: .leading)
                        GeometryReader { geo in
                            Capsule().fill(C.pro.opacity(0.35)).frame(width: max(4, geo.size.width * CGFloat(o.value) / CGFloat(max0)), height: 6)
                                .frame(maxHeight: .infinity)
                        }
                        Text("\(o.value)").font(F.inter(15, 600)).monospacedDigit().foregroundStyle(C.text)
                    }
                    .frame(height: 22)
                }
            }
        }
    }

    private func nume(_ s: String) -> String { store.echipa.toti.first { $0.id == s }?.nume ?? s.prefix(1).uppercased() + s.dropFirst() }
    private func culoareDep(_ d: String) -> Color { d == "personal" ? C.per : C.departament(d) }
    private func numeDep(_ id: String) -> String { store.numeDepartament(id) }
}

/// Dreapta: lista celor făcute, grupată pe săptămâni (după luni), cea mai nouă sus.
struct ListaCos: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.arataSensibil) private var arataSensibil
    var f: Facute

    var body: some View {
        let grupe = Dictionary(grouping: f.elemente) { e -> String in
            guard e.inchis?.peZi == true, let d = e.inchis?.data else { return "~" }
            return ZileAcum.lunea(d)
        }
        let chei = grupe.keys.filter { $0 != "~" }.sorted(by: >) + (grupe["~"] == nil ? [] : ["~"])
        LazyVStack(alignment: .leading, spacing: 10) {
            if f.elemente.isEmpty {
                Text("Nimic închis aici încă. Prima bifă umple vasul.").font(F.sora(24)).foregroundStyle(C.muted).padding(.top, 20)
            }
            ForEach(chei, id: \.self) { k in
                Lab(text: k == "~" ? "Fără zi exactă" : "Săptămâna din \(Zile.scurt(k))").padding(.top, 8)
                ForEach(grupe[k] ?? []) { e in card(e) }
            }
        }
        .padding(.trailing, 6)
    }

    private func card(_ e: Element) -> some View {
        HStack(alignment: .top, spacing: 12) {
            ZStack { Circle().fill(C.pro); Image(systemName: "checkmark").font(.system(size: 11, weight: .bold)).foregroundStyle(.white) }
                .frame(width: 22, height: 22).padding(.top, 2)
            VStack(alignment: .leading, spacing: 5) {
                Text(e.sensibil && !arataSensibil ? "Pas de sănătate" : e.text).font(F.inter(17)).foregroundStyle(C.text)
                    .fixedSize(horizontal: false, vertical: true)
                HStack(spacing: 8) {
                    if let a = e.arie { Chip(id: a) }
                    Avatar(owner: e.owner, nume: e.ownerNume, marime: 20)
                    Text(e.numeOwner).font(F.inter(15)).foregroundStyle(C.muted)
                    Text((e.inchis?.aprox == true ? "≈ " : "") + Zile.scurt(e.inchis?.data)).font(F.inter(15)).monospacedDigit().foregroundStyle(C.muted)
                        .help(e.inchis?.aprox == true ? "Data e dedusă (termenul), nu ziua bifei" : "")
                    Spacer()
                    if e.sursa == "destinatie" && (e.owner == "alex" || e.owner == "alex+andreea" || e.esteSintetic) {
                        Button("Redeschide") { try? store.redeschide(e) }
                            .buttonStyle(.plain).font(F.inter(15, 600)).foregroundStyle(C.pro)
                    }
                }
            }
        }
        .padding(14)
        .background(RoundedRectangle(cornerRadius: 16).fill(.white))
        .overlay(RoundedRectangle(cornerRadius: 16).strokeBorder(C.linie))
    }
}
