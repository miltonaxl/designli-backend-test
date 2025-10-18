import { Injectable, Logger } from '@nestjs/common';
import * as axios from 'axios';
import * as cheerio from 'cheerio';
import { WebScrapingResult, ProcessingOptions } from '../interfaces/email.interface';

/**
 * Web Scraper Service
 * Handles web scraping operations for nested link resolution
 */
@Injectable()
export class WebScraperService {
    private readonly logger = new Logger(WebScraperService.name);

    /**
     * Scrape a web page to extract links and JSON links
     * 
     * @param url - URL to scrape
     * @param options - Processing options
     * @returns Promise with scraping result
     */
    async scrapePage(url: string, options: ProcessingOptions): Promise<WebScrapingResult> {
        const startTime = Date.now();

        try {
            this.logger.log(`Scraping page: ${url}`);

            const response = await axios.default.get(url, {
                timeout: options.timeout,
                maxRedirects: options.followRedirects ? parseInt(process.env.MAX_REDIRECTS || '5') : 0,
                headers: {
                    'User-Agent': options.userAgent,
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.5',
                    'Accept-Encoding': 'gzip, deflate',
                    'Connection': 'keep-alive'
                },
                validateStatus: (status) => status < 400
            });

            const $ = cheerio.load(response.data);

            // Extract all links
            const allLinks = this.extractAllLinks($);

            // Filter JSON links
            const jsonLinks = this.filterJsonLinks(allLinks);

            // Extract metadata
            const metadata = this.extractMetadata($, response);

            const processingTime = Date.now() - startTime;

            this.logger.log(`Page scraped successfully: ${allLinks.length} total links, ${jsonLinks.length} JSON links`);

            return {
                success: true,
                content: response.data,
                contentType: response.headers['content-type'] || 'text/html',
                links: allLinks,
                jsonLinks,
                metadata: {
                    ...metadata,
                    statusCode: response.status,
                    responseTime: processingTime
                }
            };

        } catch (error) {
            this.logger.error(`Error scraping page ${url}: ${error.message}`);

            return {
                success: false,
                content: '',
                contentType: 'text/html',
                links: [],
                jsonLinks: [],
                error: error.message,
                metadata: {
                    statusCode: error.response?.status || 0,
                    responseTime: Date.now() - startTime
                }
            };
        }
    }

    /**
     * Extract all links from the page
     * 
     * @param $ - Cheerio instance
     * @returns Array of URLs
     */
    private extractAllLinks($: any): string[] {
        const links = new Set<string>();

        // Extract links from <a> tags
        $('a[href]').each((_, element) => {
            const href = $(element).attr('href');
            if (href) {
                const absoluteUrl = this.resolveUrl(href, $);
                if (absoluteUrl) {
                    links.add(absoluteUrl);
                }
            }
        });

        // Extract links from other elements that might contain URLs
        $('*').each((_, element) => {
            const text = $(element).text();
            const urls = this.extractUrlsFromText(text);
            urls.forEach(url => {
                const absoluteUrl = this.resolveUrl(url, $);
                if (absoluteUrl) {
                    links.add(absoluteUrl);
                }
            });
        });

        return Array.from(links);
    }

    /**
     * Filter links that might contain JSON
     * 
     * @param links - Array of URLs
     * @returns Array of potential JSON URLs
     */
    private filterJsonLinks(links: string[]): string[] {
        const jsonExtensions = ['.json', '.jsonp'];
        const jsonKeywords = ['json', 'data', 'api', 'config'];

        return links.filter(link => {
            const url = link.toLowerCase();

            // Check for JSON extensions
            if (jsonExtensions.some(ext => url.includes(ext))) {
                return true;
            }

            // Check for JSON keywords in URL
            if (jsonKeywords.some(keyword => url.includes(keyword))) {
                return true;
            }

            // Check for API endpoints
            if (url.includes('/api/') || url.includes('/data/')) {
                return true;
            }

            return false;
        });
    }

    /**
     * Extract metadata from the page
     * 
     * @param $ - Cheerio instance
     * @param response - HTTP response
     * @returns Metadata object
     */
    private extractMetadata($: any, response: any): any {
        const metadata: any = {
            title: $('title').text().trim() || undefined,
            description: $('meta[name="description"]').attr('content') || undefined
        };

        // Extract additional meta tags
        $('meta').each((_, element) => {
            const name = $(element).attr('name') || $(element).attr('property');
            const content = $(element).attr('content');

            if (name && content) {
                metadata[name] = content;
            }
        });

        return metadata;
    }

    /**
     * Resolve relative URLs to absolute URLs
     * 
     * @param url - URL to resolve
     * @param $ - Cheerio instance
     * @returns Absolute URL or null
     */
    private resolveUrl(url: string, $: cheerio.CheerioAPI): string | null {
        try {
            // If URL is already absolute, return as is
            if (url.startsWith('http://') || url.startsWith('https://')) {
                return url;
            }

            // For relative URLs, we need the base URL from the page
            // This is a simplified implementation
            const baseUrl = 'https://example.com'; // In a real implementation, extract from page

            if (url.startsWith('/')) {
                const urlObj = new URL(baseUrl);
                return `${urlObj.protocol}//${urlObj.host}${url}`;
            } else {
                return `${baseUrl}/${url}`;
            }
        } catch (error) {
            return null;
        }
    }

    /**
     * Extract URLs from text content
     * 
     * @param text - Text content
     * @returns Array of URLs
     */
    private extractUrlsFromText(text: string): string[] {
        const urls: string[] = [];
        const urlRegex = /(https?:\/\/[^\s]+)/gi;
        let match;

        while ((match = urlRegex.exec(text)) !== null) {
            urls.push(match[1]);
        }

        return urls;
    }

    /**
     * Check if a URL is accessible
     * 
     * @param url - URL to check
     * @param options - Processing options
     * @returns Promise<boolean>
     */
    async isUrlAccessible(url: string, options: ProcessingOptions): Promise<boolean> {
        try {
            await axios.default.head(url, {
                timeout: options.timeout,
                maxRedirects: options.followRedirects ? parseInt(process.env.MAX_REDIRECTS || '5') : 0,
                headers: {
                    'User-Agent': options.userAgent
                }
            });
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Get content type of a URL
     * 
     * @param url - URL to check
     * @param options - Processing options
     * @returns Promise<string | null>
     */
    async getContentType(url: string, options: ProcessingOptions): Promise<string | null> {
        try {
            const response = await axios.default.head(url, {
                timeout: options.timeout,
                maxRedirects: options.followRedirects ? parseInt(process.env.MAX_REDIRECTS || '5') : 0,
                headers: {
                    'User-Agent': options.userAgent
                }
            });

            return response.headers['content-type'] || null;
        } catch {
            return null;
        }
    }
}
