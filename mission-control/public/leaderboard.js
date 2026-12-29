import { creditError } from "./name-policy.js";
import { archiveCredit } from "./archive-credit.js";

const pageSize = 8;
export function linkedNickname(hash) {
  const name = hash.match(/^#leaderboard\/(.+)$/)?.[1];
  return name && !creditError(name) ? name : "";
}

// Keep the server's global ranks, including ties, when searching a subset.
export function standingsPage(rows, query, requested, exact = false) {
  const term = query.trim().toLowerCase();
  const matches = term ? rows.filter(r => exact ? r.credit === query :
    r.credit.toLowerCase().includes(term)) : rows;
  const count = matches.length;
  const page = Math.max(0, Math.min(requested, Math.ceil(count / pageSize) - 1));
  const start = page * pageSize;
  return { items: matches.slice(start, start + pageSize), count, page, start };
}

export function leaderboard({request, show, receipt, safe, int, date, repo}) {
  const el = key => document.getElementById("leader-" + key);
  const search = el("search"), section = document.getElementById("leaderboard");
  let data, page = 0, exact = false, version = 0;
  const tally = (n, label) => int(n) + " " + label + (n === 1 ? "" : "s");
  function archiveLinks(r) {
    if (!r.archive || r.credit !== archiveCredit.nickname) return "";
    const a = r.archive;
    return '<small class="leader-archive"><a target="_blank" rel="noopener" href="' + repo + '/blob/' +
      encodeURIComponent(a.release) + '/research/archive/RUNS.md">' + tally(a.reports,"archive report") + ' ↗</a>' +
      '<span><a href="#candidates">' + tally(a.projectLeads,"project lead") + '</a> · ' +
      '<a href="#candidates/prior">' + tally(a.earlierListings,"prior listing") + '</a></span></small>';
  }
  function row(r) {
    const name = safe(r.credit), stamp = date(r.lastSubmitted);
    return '<tr><td class="leader-rank"' + (r.rank===1?' data-first':'') + '>#' + int(r.rank) + '</td>' +
      '<th scope="row"><a class="leader-name" href="#leaderboard/' + encodeURIComponent(r.credit) +
      '" title="Link to this contributor’s rank">' + name + '</a><small class="leader-brief">' +
      tally(r.stars,"star") + ' · ' + tally(r.visits,"visit") + ' · ' + tally(r.followups,"follow-up") + '</small>' + archiveLinks(r) + '</th>' +
      '<td class="leader-score">' + int(r.reports) + '</td>' +
      '<td class="leader-detail">' + int(r.stars) + '</td><td class="leader-detail">' + int(r.visits) + '</td>' +
      '<td class="leader-detail">' + int(r.followups) + '</td>' +
      '<td><a class="leader-receipt" href="./?receipt=' + encodeURIComponent(r.latest) +
      '" aria-label="Latest receipt for ' + name + '" title="' + safe(stamp) + '">' +
      '<span class="leader-detail">' + safe(stamp.slice(0,16)) + ' UTC</span><span class="leader-brief">View</span></a></td></tr>';
  }
  function render() {
    if (!data) return;
    const result = standingsPage(data.contributors, search.value, page, exact);
    const {items, count, start} = result;
    page = result.page;
    el("rows").innerHTML = items.map(row).join("");
    el("table").hidden = !count;
    el("empty").hidden = !!count;
    el("empty").textContent = data.contributors.length ?
      "No matching nickname. Try another spelling." : "The first named report will appear here.";
    el("range").textContent = count > pageSize ? int(start+1)+"–"+int(start+items.length)+" of "+int(count) : "";
    el("prev").hidden = el("next").hidden = count <= pageSize;
    el("prev").disabled = page === 0;
    el("next").disabled = start + items.length >= count;
    el("clear").hidden = !search.value;
  }
  async function refresh() {
    const current = ++version;
    el("retry").disabled = true;
    section.setAttribute("aria-busy","true");
    try {
      const next = await request("?leaderboard=all");
      if (current !== version) return;
      if (!Array.isArray(next.contributors) || !Number.isSafeInteger(next.named) ||
          !Number.isSafeInteger(next.returned) || next.returned < next.named) throw Error();
      data = next;
      el("summary").textContent = [tally(data.contributors.length,"nickname"),
        tally(data.named,"named survey report"),int(data.returned-data.named)+" without a name"].join(" · ");
      el("warning").hidden = true;
      render();
    } catch {
      if (current !== version) return;
      if (!data) el("summary").textContent = "Rankings unavailable";
      el("warning").querySelector("span").textContent = data ?
        "Refresh failed. Showing rankings from " + date(data.asOf) + "." : "Could not load the leaderboard.";
      el("warning").hidden = false;
    } finally {
      if (current === version) {
        section.setAttribute("aria-busy","false");
        el("retry").disabled = false;
      }
    }
  }
  function navigate() {
    const name = linkedNickname(location.hash);
    if (name || location.hash === "#leaderboard" || exact) {
      exact = !!name;
      search.value = name;
      page = 0;
      render();
      if (name) section.scrollIntoView();
    }
    return name ? "#leaderboard" : location.hash;
  }
  search.oninput = () => {
    if (exact) history.replaceState(null,"","#leaderboard");
    exact = false;
    page = 0;
    render();
  };
  el("clear").onclick = () => { search.value = ""; search.oninput(); search.focus(); };
  el("next").onclick = () => { page++; render(); };
  el("prev").onclick = () => { page--; render(); };
  el("retry").onclick = refresh;
  el("rows").onclick = event => {
    const a = event.target.closest(".leader-receipt");
    if (!a || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const id = new URL(a.href).searchParams.get("receipt");
    history.replaceState(null,"",a.href+location.hash);
    receipt(id);
  };
  el("info").onclick = () => show("How rankings work",
    "<p>Rank is based on completed live survey reports. A first pass, a follow-up and a search with no convincing signal all count equally. Each receipt counts once.</p>" +
    "<p>The December research archive was published as "+safe(archiveCredit.publishedAs)+". Its author chose "+safe(archiveCredit.nickname)+" for both leaderboards. Archive reports and candidate studies are credited separately from live survey totals.</p>" +
    "<p>Equal totals share a rank. We count each star once per nickname and add up Gaia visits across reports. Follow-ups are independent checks of earlier signals.</p>" +
    "<p>Nicknames are case-sensitive, unverified and can be shared. Anonymous reports and reports with a hidden nickname count toward the survey total only. Select a nickname for a link to its rank.</p>");
  return { refresh, navigate };
}
