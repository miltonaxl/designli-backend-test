import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as axios from 'axios';
import { RawEmailData } from '../interfaces/email.interface';

/**
 * File Handler Service
 * Handles file operations, URL fetching, and validation
 */
@Injectable()
export class FileHandlerService {
    private readonly logger = new Logger(FileHandlerService.name);
    private readonly maxFileSize = parseInt(process.env.MAX_FILE_SIZE || '10485760'); // 10MB
    private readonly allowedExtensions = ['.eml', '.msg', '.txt'];

    /**
     * Load email from file system
     * 
     * @param filePath - Path to the email file
     * @returns Promise with raw email data
     */
    async loadEmailFromFile(filePath: string): Promise<RawEmailData> {
        try {
            this.logger.log(`Loading email from file: ${filePath}`);

            // Validate file path
            await this.validateFilePath(filePath);

            // Check file size
            const stats = await fs.stat(filePath);
            if (stats.size > this.maxFileSize) {
                throw new BadRequestException(`File size exceeds maximum allowed size of ${this.maxFileSize} bytes`);
            }

            // Read file content
            const content = await fs.readFile(filePath, 'utf-8');

            return {
                content,
                source: filePath,
                sourceType: 'file',
                size: stats.size,
                contentType: this.getContentTypeFromExtension(path.extname(filePath))
            };

        } catch (error) {
            this.logger.error(`Error loading email from file: ${error.message}`);
            if (error.code === 'ENOENT') {
                throw new NotFoundException(`Email file not found: ${filePath}`);
            }
            throw error;
        }
    }

    /**
     * Load email from URL
     * 
     * @param url - URL to the email file
     * @returns Promise with raw email data
     */
    async loadEmailFromUrl(url: string): Promise<RawEmailData> {
        try {
            this.logger.log(`Loading email from URL: ${url}`);

            // Validate URL
            await this.validateUrl(url);

            // Fetch content from URL
            const response = await axios.default.get(url, {
                timeout: parseInt(process.env.REQUEST_TIMEOUT || '30000'),
                maxRedirects: parseInt(process.env.MAX_REDIRECTS || '5'),
                headers: {
                    'User-Agent': process.env.USER_AGENT || 'RealChallenge-EmailParser/1.0'
                },
                validateStatus: (status) => status < 400
            });

            if (response.data.length > this.maxFileSize) {
                throw new BadRequestException(`File size exceeds maximum allowed size of ${this.maxFileSize} bytes`);
            }

            return {
                content: response.data,
                source: url,
                sourceType: 'url',
                size: response.data.length,
                contentType: response.headers['content-type'] || 'text/plain'
            };

        } catch (error) {
            this.logger.error(`Error loading email from URL: ${error.message}`);
            if (error.response?.status === 404) {
                throw new NotFoundException(`Email file not found at URL: ${url}`);
            }
            if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
                throw new BadRequestException(`Cannot connect to URL: ${url}`);
            }
            throw new BadRequestException(`Failed to fetch email from URL: ${error.message}`);
        }
    }

    /**
     * Validate file path
     * 
     * @param filePath - File path to validate
     */
    async validateFilePath(filePath: string): Promise<void> {
        if (!filePath || filePath.trim() === '') {
            throw new BadRequestException('File path is required');
        }

        // Check if file exists
        try {
            await fs.access(filePath);
        } catch (error) {
            throw new NotFoundException(`File not found: ${filePath}`);
        }

        // Check file extension
        const ext = path.extname(filePath).toLowerCase();
        if (!this.allowedExtensions.includes(ext)) {
            throw new BadRequestException(`File extension not allowed. Allowed extensions: ${this.allowedExtensions.join(', ')}`);
        }
    }

    /**
     * Validate URL
     * 
     * @param url - URL to validate
     */
    async validateUrl(url: string): Promise<void> {
        if (!url || url.trim() === '') {
            throw new BadRequestException('URL is required');
        }

        try {
            new URL(url);
        } catch (error) {
            throw new BadRequestException('Invalid URL format');
        }

        // Check if URL uses allowed protocols
        const allowedProtocols = ['http:', 'https:'];
        const urlObj = new URL(url);
        if (!allowedProtocols.includes(urlObj.protocol)) {
            throw new BadRequestException(`Protocol not allowed. Allowed protocols: ${allowedProtocols.join(', ')}`);
        }
    }

    /**
     * Get content type from file extension
     * 
     * @param extension - File extension
     * @returns Content type string
     */
    private getContentTypeFromExtension(extension: string): string {
        const contentTypes = {
            '.eml': 'message/rfc822',
            '.msg': 'application/vnd.ms-outlook',
            '.txt': 'text/plain'
        };

        return contentTypes[extension.toLowerCase()] || 'application/octet-stream';
    }

    /**
     * Check if file exists
     * 
     * @param filePath - File path to check
     * @returns Promise<boolean>
     */
    async fileExists(filePath: string): Promise<boolean> {
        try {
            await fs.access(filePath);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Get file stats
     * 
     * @param filePath - File path
     * @returns Promise with file stats
     */
    async getFileStats(filePath: string): Promise<any> {
        try {
            return await fs.stat(filePath);
        } catch (error) {
            this.logger.error(`Error getting file stats: ${error.message}`);
            throw error;
        }
    }
}
