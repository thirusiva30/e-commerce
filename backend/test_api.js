async function test() {
    try {
        console.log('Testing /api/reports...');
        const resR = await fetch('http://localhost:5000/api/reports');
        console.log('Status:', resR.status);
        const textR = await resR.text();
        console.log('Body snippet:', textR.slice(0, 100));

        console.log('\nTesting /api/analyze-product (Sample)...');
        const resA = await fetch('http://localhost:5000/api/analyze-product', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId: 'SAMPLE' })
        });
        console.log('Status:', resA.status);
        const textA = await resA.text();
        console.log('Body snippet:', textA.slice(0, 100));
    } catch (e) {
        console.error('Test failed:', e.message);
    }
}

test();
