// Advanced Wikipedia Fetcher with caching and multiple language support
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour cache
const cache = new Map();

export async function fetchWikipediaSummary(query, language = 'hi') {
  const cacheKey = `${language}-${query}`;
  
  // Check cache first
  if (cache.has(cacheKey)) {
    const cached = cache.get(cacheKey);
    if (Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }
  }

  try {
    const encodedQuery = encodeURIComponent(query);
    
    // Try primary API
    const res = await fetch(
      `https://${language}.wikipedia.org/api/rest_v1/page/summary/${encodedQuery}`,
      { 
        headers: { 'Api-User-Agent': 'EduBee/1.0 (Educational App)' },
        signal: AbortSignal.timeout(5000) // 5 second timeout
      }
    );
    
    if (!res.ok) {
      // Fallback to search API
      return await searchWikipedia(query, language);
    }
    
    const data = await res.json();
    const result = {
      title: data.title,
      summary: data.extract || "जानकारी नहीं मिली।",
      url: data.content_urls?.desktop?.page,
      thumbnail: data.thumbnail?.source,
      description: data.description,
      type: 'wikipedia'
    };
    
    // Cache the result
    cache.set(cacheKey, {
      data: result,
      timestamp: Date.now()
    });
    
    return result;
  } catch (error) {
    console.error('Wikipedia API Error:', error);
    return null;
  }
}

async function searchWikipedia(query, language = 'hi') {
  try {
    const res = await fetch(
      `https://${language}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*`,
      { signal: AbortSignal.timeout(5000) }
    );
    
    const data = await res.json();
    if (data.query?.search?.[0]) {
      const firstResult = data.query.search[0];
      return {
        title: firstResult.title,
        summary: firstResult.snippet.replace(/<[^>]*>/g, ''), // Remove HTML tags
        url: `https://${language}.wikipedia.org/wiki/${encodeURIComponent(firstResult.title)}`,
        type: 'wikipedia-search'
      };
    }
    return null;
  } catch (error) {
    console.error('Wikipedia Search Error:', error);
    return null;
  }
}

// Get related topics
export async function getRelatedTopics(query, language = 'hi') {
  try {
    const res = await fetch(
      `https://${language}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*&srlimit=5`,
      { signal: AbortSignal.timeout(3000) }
    );
    
    const data = await res.json();
    return data.query?.search?.map(item => ({
      title: item.title,
      snippet: item.snippet.replace(/<[^>]*>/g, '')
    })) || [];
  } catch (error) {
    return [];
  }
}
