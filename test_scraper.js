const scraper = require('./backend/services/scraper');

async function test() {
    const url = "https://www.amazon.in/dp/B0CWPDFBK7/ref=sspa_dk_detail_5?psc=1&pd_rd_i=B0CWPDFBK7&pd_rd_w=eGP3A&content-id=amzn1.sym.00892a2d-bd0e-4f46-9295-e128db4dc924&pf_rd_p=00892a2d-bd0e-4f46-9295-e128db4dc924&pf_rd_r=DED8D22ND97FF6M1FNCX&pd_rd_wg=bLnAh&pd_rd_r=1ef72557-3666-416f-87e9-3f97c3356794&aref=nLo49IIW7E&sp_csd=d2lkZ2V0TmFtZT1zcF9kZXRhaWwy";
    const result = await scraper.scrapeReviews(url);
    console.log(JSON.stringify(result, null, 2));
}

test();
