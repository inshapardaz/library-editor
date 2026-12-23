import { API_URL } from '@/config';
import { axiosPrivate, axiosPublic } from '@/utils/axios.helpers';

export const fetchFileArrayBuffer = async (url) => {
    const client = url.startsWith(API_URL) ? axiosPrivate : axiosPublic;
    const response = await client({
        url,
        method: 'GET',
        responseType: 'arraybuffer',
    });
    return response.data;
};

export default fetchFileArrayBuffer;
