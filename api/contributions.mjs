// Only fetch Ritesh's public calendar. Never accept a user-supplied URL or credentials.
const endpoint = "https://github.com/users/ritesh691/contributions";
const day = 86400000;
const iso = time => new Date(time).toISOString().slice(0,10);

async function calendar(year) {
  const query = year ? "?from="+year+"-01-01&to="+year+"-12-31" : "";
  const result = await fetch(endpoint+query, {
    headers: {"User-Agent":"ritesh691-portfolio", "Accept-Language":"en"},
    signal: AbortSignal.timeout(6500)
  });
  if (!result.ok) throw new Error("GitHub calendar unavailable");
  const html = await result.text();
  const heading = html.match(/<h2\b[^>]*>\s*([\d,]+)\s+contributions?\s+in\s+(the last year|\d{4})\s*<\/h2>/i);
  if (!heading || heading[2] !== (year ? String(year) : "the last year")) throw new Error("Missing total");
  const labels = new Map();
  for (const [,id,value] of html.matchAll(/<tool-tip\b[^>]*\bfor="(contribution-day-component-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi)) {
    labels.set(id, value==="No" ? 0 : Number(value.replaceAll(",","")));
  }
  const counts = {};
  const dates = new Set();
  let sum=0;
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const count = labels.get(tag.match(/\bid="([^"]+)"/)?.[1]);
    if (!date || dates.has(date) || !Number.isSafeInteger(count)) throw new Error("Incomplete calendar");
    dates.add(date);
    if (count) counts[date]=count;
    sum+=count;
  }
  const sorted = [...dates].sort();
  const start=sorted[0], through=sorted.at(-1);
  if (sum!==Number(heading[1].replaceAll(",","")) || dates.size<365 ||
      dates.size!==(Date.parse(through)-Date.parse(start))/day+1 ||
      (year && (start!==year+"-01-01" || through!==year+"-12-31"))) {
    throw new Error("Inconsistent calendar");
  }
  return {start,through,counts};
}

export default async function handler(request, response) {
  try {
    // The public rolling calendar can end a day earlier than the annual view.
    const now=Date.now();
    const year=new Date(now+5.5*3600000).getUTCFullYear();
    const years=Array.from({length:year-2025+1},(_,i)=>2025+i);
    const [profile,...annual]=await Promise.all([calendar(),...years.map(calendar)]);
    const counts=Object.assign({},...annual.map(item=>item.counts));
    const through=[iso(now),...Object.keys(counts)].sort().at(-1);
    response.setHeader("Cache-Control","public, max-age=0, s-maxage=300");
    return response.status(200).json({profile,history:{through,counts}});
  } catch {
    response.setHeader("Cache-Control","no-store");
    return response.status(502).json({error:"GitHub calendar unavailable"});
  }
}
