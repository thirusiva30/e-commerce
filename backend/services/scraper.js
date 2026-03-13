const puppeteer = require('puppeteer');

/**
 * ScraperService for extracting ecommerce reviews
 */
class ScraperService {
    static async scrapeReviews(url) {
        console.log(`[SCRAPER] Starting scan for: ${url}`);
        let browser;
        try {
            browser = await puppeteer.launch({ 
                headless: "new",
                args: [
                    '--no-sandbox', 
                    '--disable-setuid-sandbox', 
                    '--disable-blink-features=AutomationControlled',
                    '--use-gl=desktop',
                    '--disable-infobars',
                    '--window-size=1280,800'
                ]
            });
            const page = await browser.newPage();
            
            // Mask automation
            await page.evaluateOnNewDocument(() => {
                Object.defineProperty(navigator, 'webdriver', { get: () => false });
            });

            await page.setViewport({ width: 1280, height: 800 });
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36');
            
            // Navigate
            await page.goto(url, { waitUntil: 'load', timeout: 60000 });

            // Diagnostic: What did we hit?
            const body = await page.evaluate(() => document.body.innerText.slice(0, 500));
            console.log(`[SCRAPER DEBUG] Page Start: ${body.replace(/\n/g, ' ')}`);

            // Handle Amazon "Continue shopping" / soft block
            const bypassSuccessful = await page.evaluate(async () => {
                const links = Array.from(document.querySelectorAll('a, button, .a-button-text'));
                const continueBtn = links.find(el => el.innerText.includes('Continue shopping'));
                if (continueBtn) {
                    continueBtn.click();
                    return true;
                }
                return false;
            });

            if (bypassSuccessful) {
                console.log('[SCRAPER] Bypass: Clicked "Continue shopping"');
                await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 10000 }).catch(() => {});
            }

            // Check for hard Captcha
            const isBlocked = await page.evaluate(() => {
                const text = document.body.innerText;
                return text.includes('Type the characters you see in this image') || 
                       text.includes('Enter the characters you see below');
            });

            if (isBlocked) {
                console.error('[SCRAPER] HARD BLOCK: Amazon Captcha detected.');
                return { success: false, error: "Amazon bot detection blocked the request. Try again in a few minutes or provide reviews manually." };
            }

            const isAmazon = url.includes('amazon');
            const isFlipkart = url.includes('flipkart');

            let reviews = [];
            let productName = "Unknown Product";

            if (isAmazon) {
                await page.waitForSelector('#productTitle', { timeout: 15000 }).catch(() => {});
                
                productName = await page.$eval('#productTitle', el => el.innerText.trim()).catch(() => "Amazon Product");

                // Scroll to load lazy-loaded elements
                await page.evaluate(() => window.scrollBy(0, 1200));
                await new Promise(r => setTimeout(r, 3000));

                reviews = await page.evaluate(() => {
                    const selectors = [
                        '.review-text-content span', 
                        '[data-hook="review-body"]',
                        '.a-size-base.review-text',
                        '.review-text'
                    ];
                    let list = [];
                    selectors.forEach(s => {
                        const items = Array.from(document.querySelectorAll(s)).map(el => el.innerText.trim());
                        list = [...list, ...items];
                    });
                    // Filter out short garbage and duplicates
                    return [...new Set(list)].filter(t => t.length > 30);
                });
            } else if (isFlipkart) {
                productName = await page.$eval('.B_NuCI', el => el.innerText.trim()).catch(() => "Flipkart Product");
                reviews = await page.$$eval('._2-N8zT, .t-ZTKy span', (elements) => 
                    elements.map(el => el.innerText.trim()).filter(t => t.length > 25)
                ).catch(() => []);
            }

            console.log(`[SCRAPER] Successfully pulled ${reviews.length} reviews for ${productName}`);

            if (reviews.length === 0) {
                return { 
                    success: false, 
                    error: "No customer reviews found. Please ensure the product has public reviews available.",
                    productName 
                };
            }

            return {
                success: true,
                productName,
                reviews: reviews.slice(0, 15)
            };

        } catch (error) {
            console.error(`[SCRAPER ERROR] ${error.message}`);
            return { success: false, error: `Critical failure: ${error.message}` };
        } finally {
            if (browser) await browser.close();
        }
    }
}

module.exports = ScraperService;
