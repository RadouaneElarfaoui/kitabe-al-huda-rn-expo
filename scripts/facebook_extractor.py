import re
import urllib.request
import urllib.parse
import sys

def get_facebook_video_direct_url(video_url):
    """
    Extracts direct video URLs (HD and SD) from a Facebook video URL.
    Logic ported from AnimeSeven-RN (FacebookService.js).
    """
    try:
        print(f"Fetching embed for: {video_url}")
        
        # 1. Construct the embed URL
        encoded_url = urllib.parse.quote(video_url)
        embed_url = f"https://www.facebook.com/plugins/video.php?href={encoded_url}"
        
        # 2. Fetch the HTML content
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        
        req = urllib.request.Request(embed_url, headers=headers)
        with urllib.request.urlopen(req) as response:
            html = response.read().decode('utf-8')
            
        # 3. Extract sources using Regex
        hd_match = re.search(r'"hd_src":"(.*?)"', html)
        sd_match = re.search(r'"sd_src":"(.*?)"', html)
        
        sources = {}
        
        if hd_match:
            raw_hd = hd_match.group(1)
            decoded_hd = urllib.parse.unquote(raw_hd).replace(r'\/', '/')
            sources['hd_src'] = decoded_hd
            
        if sd_match:
            raw_sd = sd_match.group(1)
            decoded_sd = urllib.parse.unquote(raw_sd).replace(r'\/', '/')
            sources['sd_src'] = decoded_sd
            
        if not sources:
            print("No video sources found in the embed HTML.")
            return None
            
        return sources

    except Exception as e:
        print(f"Error extracting video URL: {e}")
        return None

if __name__ == "__main__":
    if len(sys.argv) > 1:
        url = sys.argv[1]
        print(get_facebook_video_direct_url(url))
    else:
        print("Usage: python facebook_extractor.py <facebook_video_url>")
