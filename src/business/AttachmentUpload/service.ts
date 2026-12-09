import Request from '@/utils/request';

export interface FileAttachment {
  uuid: string;
  name: string;
}

export const setUpload = (file: File) => {
  const data = new FormData();
  data.append('file', file);
  return Request.post<FormData, FileAttachment>(`/api/file/upload`, data);
};

export const setDownload = (uuid: string) => Request.postBlob(`/api/file/download`, { uuid });
