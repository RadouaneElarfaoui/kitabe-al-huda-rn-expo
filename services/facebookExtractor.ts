/**
 * Facebook Video Extractor Service
 * Extracts direct video URLs from Facebook video links
 * Ported from AnimeSeven-RN FacebookService.js
 */

interface VideoSources {
    hd_src?: string;
    sd_src?: string;
}

const extractVideoSources = (html: string): VideoSources => {
    const hdMatch = html.match(/"hd_src":"(.*?)"/);
    const sdMatch = html.match(/"sd_src":"(.*?)"/);

    const sources: VideoSources = {};

    if (hdMatch) {
        sources.hd_src = decodeURIComponent(hdMatch[1]).replace(/\\\//g, '/');
    }

    if (sdMatch) {
        sources.sd_src = decodeURIComponent(sdMatch[1]).replace(/\\\//g, '/');
    }

    return sources;
};

export const getFacebookVideoDirectUrl = async (videoUrl: string): Promise<string | null> => {
    try {
        console.log('🔍 Extracting direct URL from:', videoUrl);

        // Construct embed URL
        const embedUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(videoUrl)}`;

        // Fetch HTML
        const response = await fetch(embedUrl);
        const html = await response.text();

        // Extract sources
        const sources = extractVideoSources(html);

        // Prioritize SD for audio (lighter)
        const directUrl = sources.sd_src || sources.hd_src;

        if (!directUrl) {
            console.error('❌ No video sources found');
            return null;
        }

        console.log('✅ Direct URL extracted');
        return directUrl;
    } catch (error) {
        console.error('❌ Error extracting Facebook video URL:', error);
        return null;
    }
};
