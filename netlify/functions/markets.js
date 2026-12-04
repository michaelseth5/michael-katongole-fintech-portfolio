// Netlify adapter for the shared API (also deployed under Vercel /api/markets).
// All sources are public, read-only endpoints; no API keys are committed.
const {marketData}=require('../../api/markets.js');

function apiError(statusCode, body, headers = {}) {
  return {
    statusCode,
    headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store', ...headers},
    body:JSON.stringify(body)
  };
}

function methodNotAllowed() {
  return apiError(405, {error:'Method not allowed. Use GET.'}, {Allow:'GET'});
}

const tradeCache = new Map();
const inFlightTrade = new Map();
async function tradeFlows(event) {
  const params = event.queryStringParameters || {};
  const reporter = Number(params.reporter);
  const year = Number(params.year || 2023);
  if (!Number.isInteger(reporter) || reporter < 1 || reporter > 999 ||
      !Number.isInteger(year) || year < 2015 || year > 2025) {
    return apiError(400, {
      error:'Use a numeric UN reporter code (1–999) and a year from 2015 to 2025.',
      example:'/api/financial?dataset=trade&reporter=842&year=2024'
    });
  }
  const key = reporter + ':' + year;
  const cached = tradeCache.get(key);
  if (cached && cached.expires > Date.now()) return cached.response;
  const query = new URLSearchParams({
    reporterCode: String(reporter), period: String(year),
    cmdCode: 'TOTAL', flowCode: 'X,M'
  });
  const url = 'https://comtradeapi.un.org/public/v1/preview/C/A/HS?' + query;
  if (inFlightTrade.has(key)) return inFlightTrade.get(key);
  const pending = (async () => {
  try {
    const upstream = await fetch(url, {headers:{Accept:'application/json'},signal:AbortSignal.timeout(14000)});
    if (!upstream.ok) throw Error('Comtrade HTTP ' + upstream.status);
    const payload = await upstream.json();
    if (payload.error) throw Error('Comtrade returned an error');
    const flows = (Array.isArray(payload.data) ? payload.data : [])
      .filter(row => (row.flowCode === 'X' || row.flowCode === 'M') && Number(row.partnerCode) > 0 &&
          (row.partner2Code == null || Number(row.partner2Code) === 0) &&
          (row.customsCode == null || row.customsCode === 'C00') &&
          (row.motCode == null || Number(row.motCode) === 0) &&
          Number(row.partnerCode) !== reporter && Number(row.primaryValue) > 0 &&
          String(row.cmdCode).toUpperCase() === 'TOTAL')
      .map(row => ({
        from: row.flowCode === 'X' ? reporter : Number(row.partnerCode),
        to: row.flowCode === 'X' ? Number(row.partnerCode) : reporter,
        flow: row.flowCode,
        usd: Number(row.primaryValue), partner: row.partnerDesc || null,
        year: Number(row.refYear || year)
      }));
    const byDirection = new Map();
    for (const row of flows) {
      const k = [row.from,row.to,row.flow,row.year].join(':');
      if (!byDirection.has(k) || byDirection.get(k).usd < row.usd) byDirection.set(k,row);
    }
    const unique = [...byDirection.values()];
    const response = { statusCode:200, headers:{
      'Content-Type':'application/json; charset=utf-8',
      'Cache-Control':'public, max-age=600, s-maxage=3600'
    }, body:JSON.stringify({
      flows:unique, reporter, year, retrievedAt:new Date().toISOString(),
      source:'UN Comtrade public API - annual reporter-recorded merchandise imports and exports',
      coverage:'Public preview limited to 500 records; not global or real-time capital flows',
      unit:'USD', count:unique.length, limited:Number(payload.count || payload.data?.length || 0)>=500
    }) };
    tradeCache.set(key,{expires:Date.now()+3600000,response});
    return response;
  } catch(err) {
    return apiError(503,{error:'UN Comtrade data currently unavailable',flows:[]});
  }
  })().finally(()=>inFlightTrade.delete(key));
  inFlightTrade.set(key,pending);
  return pending;
}


const gdpCache = new Map();
async function gdpData(event) {
  const iso = String(event.queryStringParameters?.country || '').toUpperCase();
  const year = Number(event.queryStringParameters?.year || 2024);
  const headers = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=600, s-maxage=86400'};
  const reply = (statusCode,body)=>({statusCode,headers,body:JSON.stringify(body)});
  if (!/^[A-Z]{3}$/.test(iso) || !Number.isInteger(year) || year < 2015 || year > 2025)
    return apiError(400,{
      error:'Use a three-letter ISO country code and a year from 2015 to 2025.',
      example:'/api/financial?dataset=gdp&country=USA&year=2024'
    });
  const key=iso+':'+year, cached=gdpCache.get(key);
  if(cached && cached.expires>Date.now())return cached.response;
  try {
    const url='https://api.worldbank.org/v2/country/'+iso+'/indicator/NY.GDP.MKTP.CD?format=json&date='+(year-3)+':'+year+'&per_page=20';
    const response=await fetch(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error('World Bank API status '+response.status);
    const raw=await response.json();
    const data=Array.isArray(raw?.[1])?raw[1]:[];
    const observation=data.filter(x=>Number(x.value)>0&&Number(x.date)<=year)
      .sort((a,b)=>Number(b.date)-Number(a.date))[0];
    const body=observation?{country:iso,value:Number(observation.value),year:Number(observation.date),indicator:'GDP (current US$)',source:'World Bank World Development Indicators'}:
      {country:iso,value:null,year:null,indicator:'GDP (current US$)',source:'World Bank World Development Indicators'};
    const result=reply(200,body);
    gdpCache.set(key,{response:result,expires:Date.now()+86400000});
    return result;
  } catch(e){return apiError(503,{error:'GDP source temporarily unavailable',value:null});}
}

exports.financialHandler = async function(event) {
  if(event.httpMethod!=='GET') return methodNotAllowed();
  if(event.queryStringParameters?.dataset==='trade') return tradeFlows(event);
  if(event.queryStringParameters?.dataset==='gdp') return gdpData(event);
  return apiError(400,{
    error:'Set dataset to trade or gdp.',
    examples:[
      '/api/financial?dataset=trade&reporter=842&year=2024',
      '/api/financial?dataset=gdp&country=USA&year=2024'
    ]
  });
};

exports.handler=async function(event){
 if(event.httpMethod!=='GET') return methodNotAllowed();
 const dataset = event.queryStringParameters?.dataset;
 if(dataset==='trade' || dataset==='gdp') return exports.financialHandler(event);
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=60, s-maxage=120, stale-while-revalidate=120'};
 try{
  const data=await marketData();
  if(Object.keys(data.quotes).length) return {statusCode:200,headers,body:JSON.stringify(data)};
 }catch(e){}
 return apiError(503,{error:'Market feeds unavailable',quotes:{}});
};
