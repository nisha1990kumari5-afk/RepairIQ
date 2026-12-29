// Debug: check what vite would embed
import('./src/data/catalog-data.js').then(({ DEVICES }) => {
  import('./src/data/guides-data.js').then(({ GUIDES }) => {
    import('./src/data/diagnostics-data.js').then(({ DIAGNOSTICS }) => {
      const all = { c: DEVICES, g: GUIDES, d: DIAGNOSTICS };
      const json = JSON.stringify(all);
      console.log('Total JSON bytes:', Buffer.byteLength(json, 'utf8'));
      console.log('Guide keys:', Object.keys(GUIDES));
      console.log('All 10 guides present:', [
        'p-iphone13-port','p-galaxys23-port','p-pixel7-port',
        'p-mba-m1-battery','p-airpods2-charge',
        'p-airpods2-pads','p-xm5-charge','p-qc45-charge',
        'p-iphone13-battery','p-xps13-ssd'
      ].every(k => k in GUIDES));
    });
  });
});
