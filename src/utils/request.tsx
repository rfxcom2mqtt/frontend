import axios, { AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import config from './config';

// Configure axios defaults
axios.defaults.headers.post['Access-Control-Allow-Origin'] = '*';

// Build the API base URL from the public path and the sub-path base path.
// Avoid appending the base path twice when publicPath already ends with it
// (e.g. both are set to the same proxy prefix such as /rfxcom), which would
// otherwise produce a doubled prefix (/rfxcom/rfxcom/api) and 404.
const basePath = (config.basePath || '').replace(/^\/+/, '').replace(/\/+$/, '');
const publicPath = (config.publicPath || '').replace(/\/+$/, '');
const pathPart = basePath ? `/${basePath}` : '';
const prefix = basePath && publicPath.endsWith(pathPart)
  ? publicPath
  : publicPath + pathPart;
axios.defaults.baseURL = prefix + '/api';

// Set reasonable timeout
axios.defaults.timeout = 10000; // 10 seconds

/**
 * Requests a URL, returning a promise
 *
 * @param  {string} url       The URL we want to request
 * @param  {object} [options] The options we want to pass to axios
 *
 * @return {Promise<any>}     The response data
 */
export default function request<T = any>(url: string, options?: AxiosRequestConfig): Promise<T> {
    // Log request in development environment
    if (process.env.NODE_ENV === 'development') {
        console.debug(`API Request: ${options?.method || 'GET'} ${url}`);
    }

    return axios({ url, ...options })
        .then(checkStatus)
        .then(parseJSON)
        .catch(handleError);
}

/**
 * Checks if a network request came back fine, and throws an error if not
 *
 * @param  {AxiosResponse} response   A response from a network request
 *
 * @return {AxiosResponse} Returns the response if successful
 * @throws {Error} Throws an error if the request failed
 */
function checkStatus(response: AxiosResponse): AxiosResponse {
    if (response.status >= 200 && response.status < 300) {
        return response;
    }

    const error: Error & { response?: AxiosResponse } = new Error(response.statusText || `Error ${response.status}`);
    error.response = response;
    throw error;
}

/**
 * Parses the JSON returned by a network request
 *
 * @param  {AxiosResponse} response A response from a network request
 *
 * @return {any|null}      The parsed JSON from the request or null for empty responses
 */
function parseJSON(response: AxiosResponse): any | null {
    if (response.status === 204 || response.status === 205 || response.status === 504) {
        return null;
    }
    return response.data;
}

/**
 * Handles errors from the API request
 * 
 * @param {AxiosError|Error} error The error that occurred
 * @throws {Error} Rethrows the error with additional context
 */
function handleError(error: AxiosError | Error): never {
    // Handle Axios errors with response
    if (axios.isAxiosError(error) && error.response) {
        const { status, statusText, data } = error.response;
        const errorMessage = data?.message || statusText || `Error ${status}`;
        console.error(`API Error (${status}): ${errorMessage}`, error);
        
        // Enhance error with more context
        const enhancedError = new Error(`API Error (${status}): ${errorMessage}`);
        throw enhancedError;
    }
    
    // Handle network errors (no response)
    if (axios.isAxiosError(error) && error.request) {
        console.error('Network Error: No response received', error);
        throw new Error('Network Error: Unable to connect to the server');
    }
    
    // Handle other errors
    console.error('Request Error:', error);
    throw error;
}
