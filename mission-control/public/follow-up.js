const receipt=new URLSearchParams(location.search).get("receipt");
if(receipt && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-)4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(receipt)){
  document.getElementById("prompt").textContent=
    "Use https://planets-at-home.vercel.app/follow-up.html to check Gaia receipt "+receipt+
    " with TESS. Ask me for public credit or anon. Freeze the prediction before checking later sectors. Submit the measurements and verify my research receipt. Stop if the target or data cannot be verified.";
}
