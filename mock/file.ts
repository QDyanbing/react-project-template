import type { FileAttachment } from '@/business/AttachmentUpload/service';
import type { MockContext, MockRoute } from '../plugins/mock';
import { authorize, createError, createSuccess } from './utils';

const files = new Map<string, File>();

export default [
  {
    method: 'POST',
    path: `/api/file/upload`,
    handler: ({ request, body }: MockContext) => {
      const authorization = authorize(request);
      if (!authorization.authorized) return authorization.response;

      const file = body instanceof FormData ? body.get('file') : undefined;
      if (!(file instanceof File)) return createError('请选择文件', 400);

      const uuid = crypto.randomUUID();
      files.set(uuid, file);
      return createSuccess<FileAttachment>({ uuid, name: file.name });
    },
  },
  {
    method: 'POST',
    path: `/api/file/download`,
    handler: async ({ request, body }: MockContext<{ uuid: string }>) => {
      const authorization = authorize(request);
      if (!authorization.authorized) return authorization.response;

      if (!body?.uuid) return createError('缺少文件标识', 400);
      const file = files.get(body.uuid);
      if (!file) return createError('文件不存在', 404);

      return {
        body: Buffer.from(await file.arrayBuffer()),
        headers: {
          'Content-Type': 'application/octet-stream',
          'Content-Disposition': 'attachment',
        },
      };
    },
  },
] satisfies MockRoute[];
