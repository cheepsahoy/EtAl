import {normalizeOpenAlexText} from './openAlexTextUtils.js'

class OA_API {
    #api_token

    constructor(your_token = null) {
        this.#api_token = your_token
    }

    //-------------Public Functions-----------------
    //note we can request mulitple works with the pipe symbol '|', see
    //https://blog.ourresearch.org/fetch-multiple-dois-in-one-openalex-api-request/
    //max 100 w/ single API request
    //author returns must use the open-alex ID associated with the

    /**
     *
     * @param {string} searchQuerry
     * @returns {Promise<OA_AutocompleteSearch>}
     */
    async simpleSearchByName(searchQuerry) {
        const searchParam = encodeURIComponent(searchQuerry.trim())
        const searchPath = `autocomplete/works?q=${searchParam}`

        return await this._queryAPI('GET', searchPath)
    }

    async deepSearchByQuerry(searchQuerry, page = 1) {
        const encodedSearch = encodeURIComponent(searchQuerry.trim())
        const finalPath =
            `works?select=${OA_API.SEARCH_WORK_FIELDS}&search=${encodedSearch}` + `&per-page=100&page=${page}`

        return await this._queryAPI('GET', finalPath)
    }

    /**
     *
     * @param {string} doi
     * @returns {Promise<OA_WorkObject}
     */
    async getSingleWorkbyDOI(doi) {
        let doiURL = OA_API.OPEN_ALEX_DOI_URL + doi
        let resp = await this._queryAPI('GET', `works/${doiURL}?select=${OA_API.CITATION_WORK_FIELDS}`)
        return resp
    }

    /**
     * @param {string} openAlexID
     * @returns {Promise<OA_WorkObject>}
     */
    async getSingleWorkByOpenAlexID(openAlexID) {
        const extractedID = this._extractOpenAlexID(openAlexID)
        return await this._queryAPI('GET', `works/${extractedID}?select=${OA_API.CITATION_WORK_FIELDS}`)
    }

    /**
     *
     * @param {array} alexIDArray
     * @returns {Promise<OA_WorkObject[]}
     */
    async getMultiWorks(alexIDArray) {
        let finalProduct = []
        let miniBuilder = []
        for (const alexID of alexIDArray) {
            if (miniBuilder.length === 50) {
                let pathConjoin = miniBuilder.join('|')
                let finalPath =
                    `works?per-page=100&select=${OA_API.OUTGOING_WORK_FIELDS}&filter=openalex:` + pathConjoin
                let resp = await this._queryAPI('GET', finalPath)
                let results = resp.results
                finalProduct = finalProduct.concat(results)
                miniBuilder = []
            }
            miniBuilder.push(alexID)
        }

        if (miniBuilder.length > 0) {
            let pathConjoin = miniBuilder.join('|')
            let finalPath = `works?per-page=100&select=${OA_API.OUTGOING_WORK_FIELDS}&filter=openalex:` + pathConjoin
            let resp = await this._queryAPI('GET', finalPath)
            let results = resp.results
            finalProduct = finalProduct.concat(results)
            miniBuilder = []
        }

        return finalProduct
    }

    /**
     * Fetches every work citing alexID. Uses numbered pages because OpenAlex requires
     * an API key for cursor paging; numbered pages stop at MAX_CITING_WORKS results.
     * @param {string} alexID
     * @returns {Promise<OA_WorkObject[]>}
     */
    async getCites(alexID) {
        const path =
            `works?per-page=${OA_API.CITES_PER_PAGE}&select=${OA_API.CITATION_WORK_FIELDS}` + `&filter=cites:${alexID}`

        const firstPage = await this._queryAPI('GET', `${path}&page=1`)
        // cited_by_count can differ from the live result count, so check again here
        // rather than silently building a truncated graph.
        if (firstPage.meta.count > OA_API.MAX_CITING_WORKS) {
            throw new Error(OA_API.TOO_MANY_CITATIONS_MESSAGE)
        }

        const fullCites = [...firstPage.results]
        const totalPages = Math.ceil(firstPage.meta.count / OA_API.CITES_PER_PAGE)

        // Small batches keep us under OpenAlex's 10 requests/second limit.
        for (let start = 2; start <= totalPages; start += OA_API.CITES_PAGE_CONCURRENCY) {
            const batch = []
            for (let page = start; page < start + OA_API.CITES_PAGE_CONCURRENCY && page <= totalPages; page++) {
                batch.push(this._queryAPI('GET', `${path}&page=${page}`))
            }
            for (const response of await Promise.all(batch)) {
                fullCites.push(...response.results)
            }
        }

        return fullCites
    }

    //-------------Static Values-----------------
    static OPEN_ALEX_URL = 'https://api.openalex.org/'
    static OPEN_ALEX_DOI_URL = 'https://doi.org/'
    static CITES_PER_PAGE = 200
    static CITES_PAGE_CONCURRENCY = 4
    // OpenAlex serves at most 10,000 results through numbered pages.
    static MAX_CITING_WORKS = 10000
    static TOO_MANY_CITATIONS_MESSAGE = 'Et Al currently does not support papers with more than 10,000 citations.'
    // OpenAlex select supports root-level fields only, so nested author and
    // source details are requested through their complete parent objects.
    static CITATION_WORK_FIELDS = [
        'id',
        'doi',
        'title',
        'publication_date',
        'primary_location',
        'authorships',
        'referenced_works',
        'cited_by_count',
    ].join(',')
    static OUTGOING_WORK_FIELDS = ['id', 'doi', 'title', 'publication_date', 'primary_location', 'authorships'].join(
        ',',
    )
    static SEARCH_WORK_FIELDS = ['id', 'doi', 'title', 'authorships', 'cited_by_count'].join(',')

    //-------------Private Functions------------------
    /**
     *
     * @param {string} method
     * @param {string} path
     * @param {object} params
     * @returns {Promise}
     */
    async _queryAPI(method, path, params = '') {
        const methodUpper = method.toUpperCase()
        const fixedPath = OA_API.OPEN_ALEX_URL + path

        let payload = {
            method: methodUpper,
        }

        /**
         * the API code has changed w/ Open Alex. you actually append it to the end of the request, I'll make the change later.
         */
        /*   if (this.#api_token) {
            payload.headers.api_key = this.#api_token
        } */

        if (params !== '' && methodUpper == 'POST') {
            payload.body = JSON.stringify(params)
        }

        const resp = await fetch(fixedPath, payload)
        if (!resp.ok) {
            const error = new Error(`API error: ${resp.status} ${resp.statusText}`)
            error.status = resp.status
            throw error
        }
        return normalizeOpenAlexText(await resp.json())
    }

    /**
     *
     * @param {string} openAlex_URL
     * @returns {string} this is JUST the ID# of the openalex ID
     */
    _extractOpenAlexID(openAlex_URL) {
        const regex = /(W\d+)/gm
        const alexID = openAlex_URL.match(regex)
        return alexID[0]
    }
}

export default OA_API
