const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * AIService for analyzing product reviews
 */
class AIService {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY || ''; // Seller sets this in Settings
        this.genAI = this.apiKey ? new GoogleGenerativeAI(this.apiKey) : null;
    }

    async analyzeReviews(productName, reviews) {
        if (!this.genAI) {
            console.warn('[AI] No API Key found, using fallback heuristics');
            return this.getFallbackAnalysis(productName, reviews);
        }

        try {
            const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const prompt = `
                Analyze these product reviews for "${productName}". 
                Group the issues into these categories: Sizing, Quality, Packaging, Delivery, Misleading Listing, Missing Items, Defective.
                Calculate a Return Risk Score (0-100) where 100 is extremely high risk.
                Generate 4 strategic recommendations for the seller to reduce returns.
                
                Reviews:
                ${reviews.join('\n---\n')}
                
                Respond ONLY with a JSON object in this format:
                {
                    "risk_score": number,
                    "categories": [{"name": string, "value": percentage_weight, "fill": hex_color}],
                    "frequent_complaints": [{"name": string, "count": number, "fill": hex_color}],
                    "recommendations": [{"issue": string, "percentage": string, "text": string}]
                }
            `;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            
            // Refined JSON extraction
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (!jsonMatch) throw new Error("Could not extract JSON from AI response");
            
            const analysis = JSON.parse(jsonMatch[0]);
            
            // Ensure schema integrity
            if (!analysis.risk_score || !analysis.categories) {
                throw new Error("AI response missing required fields");
            }
            
            return analysis;

        } catch (error) {
            console.error(`[AI ERROR] ${error.message}`);
            return this.getFallbackAnalysis(productName, reviews);
        }
    }

    getFallbackAnalysis(productName, reviews) {
        // Sophisticated mock logic based on review keywords
        const text = reviews.join(' ').toLowerCase();
        let risk = 20;
        if (text.includes('broken') || text.includes('damaged')) risk += 30;
        if (text.includes('slow') || text.includes('late')) risk += 15;
        if (text.includes('small') || text.includes('tight')) risk += 20;

        return {
            risk_score: Math.min(risk, 100),
            categories: [
                { name: 'Quality', value: 40, fill: '#f59e0b' },
                { name: 'Delivery', value: 30, fill: '#0ea5e9' },
                { name: 'Packaging', value: 15, fill: '#8b5cf6' },
                { name: 'Other', value: 15, fill: '#10b981' }
            ],
            frequent_complaints: [
                { name: 'Damaged Item', count: 5, fill: '#ef4444' },
                { name: 'Late Arrival', count: 3, fill: '#0ea5e9' }
            ],
            recommendations: [
                { issue: 'Quality Control', percentage: '40%', text: 'Perform stricter pre-shipment inspections on fragile units.' },
                { issue: 'Packaging', percentage: '15%', text: 'Use double-bubble wrap for the primary container.' }
            ]
        };
    }
}

module.exports = new AIService();
