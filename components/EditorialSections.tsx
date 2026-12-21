const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function FieldGuide() {
  return <section className="field-guide section" id="field-guide">
    <div className="guide-heading"><div><p className="eyebrow"><span className="red-line"/> BEFORE YOU GO</p><h2>A little thought<br/><em>goes a long way.</em></h2></div><p>Good days outside begin before the trail. Take what you need, leave room for the unexpected, and look after the places you visit.</p></div>
    <div className="guide-layout"><div className="guide-image photo"><img src={`${base}/images/forestwalk.webp`} alt="A trail winding through a sunlit forest" loading="lazy" /></div><div className="guide-list"><article><span>01 / PLAN</span><h3>Know the way.</h3><p>Check the route and weather before you leave. Share your plans with someone you trust and be ready to turn back when conditions change.</p></article><article><span>02 / PACK</span><h3>Bring the essentials.</h3><p>Water, suitable layers, a light and a small first-aid kit can make a long day more comfortable. Pack for the place and the conditions.</p></article><article><span>03 / CARE</span><h3>Leave a lighter trace.</h3><p>Stay on established paths, carry your rubbish home and give wildlife space. Leave the landscape ready for the next person.</p></article></div></div>
  </section>;
}

export function Community() {
  return <section className="community" id="community"><div className="community-photo"><img src={`${base}/images/hero.webp`} alt="Mountain peaks and a valley in soft light" loading="lazy" /></div><div className="community-body"><p className="eyebrow"><span className="red-line"/> THE PEOPLE ALONG THE WAY</p><h2>Better days,<br/><em>together.</em></h2><p className="community-lead">The view is only part of the story.</p><p>There’s a particular kind of connection that comes from sharing a trail: waiting at the bend, passing around a snack, and watching the weather roll in together.</p><p>Whether you’re heading out with old friends or meeting new ones along the way, make space for different paces and look out for each other.</p><a className="text-link" href="#journal">Read the field notes <span aria-hidden="true">↗</span></a></div><div className="community-index">OUTSIDE IS BETTER SHARED &nbsp; / &nbsp; STURE</div></section>;
}

export function LandscapeBreak() {
  return <section className="landscape-break" aria-label="A moment in the landscape"><img src={`${base}/images/lake.webp`} alt="Mountain scenery reflected in a still lake" loading="lazy"/><div className="landscape-text"><p className="eyebrow light"><span className="red-line"/> A MOMENT TO LOOK AROUND</p><h2>Take the<br/><em>long way home.</em></h2><p>Some places ask nothing of you but to be there.</p></div><div className="landscape-mark">STURE &nbsp; / &nbsp; FIELD NOTES</div></section>;
}
