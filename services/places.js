async function searchPlaces(q) {
  const res = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': process.env.GOOGLE_GEOCODING_KEY
    },
    body: JSON.stringify({
      input: q,
      includedPrimaryTypes: ['locality', 'postal_code']   
    })
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Places search failed');

  const places = [];
  for (const s of data.suggestions || []) {
    const p = s.placePrediction;
    if (!p) continue;
    places.push({
      placeId:   p.placeId,
      main:      p.structuredFormat?.mainText?.text || p.text.text,   
      secondary: p.structuredFormat?.secondaryText?.text || ''         
    });
  }
  return places;
}

module.exports = { searchPlaces };