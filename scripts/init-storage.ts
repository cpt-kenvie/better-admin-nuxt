import { createClient } from '@supabase/supabase-js'

/** 仅手动配置头像存储时运行。已存在的存储桶不自动调整其权限。 */
const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY
const bucket = process.env.SUPABASE_AVATAR_BUCKET || 'avatars'

if (!url || !key)
  throw new Error('请先配置 SUPABASE_URL 和 SUPABASE_SECRET_KEY。')
const storage = createClient(url, key, {
  auth: { persistSession: false }
}).storage
const { data, error } = await storage.listBuckets()
if (error) throw new Error('无法读取存储桶列表，请检查服务地址和服务端凭据。')

const existing = data.find(item => item.name === bucket)
if (existing) {
  if (!existing.public)
    throw new Error('该存储桶是私有的。请指定独立的公开头像桶。')
  console.log('头像存储桶已存在。')
} else {
  const result = await storage.createBucket(bucket, {
    public: true,
    // 限制与服务端头像上传规则一致，仅允许不超过 2 MiB 的图片。
    fileSizeLimit: 2 * 1024 * 1024,
    allowedMimeTypes: ['image/webp', 'image/png', 'image/jpeg']
  })
  if (result.error) throw new Error('创建头像存储桶失败，请检查项目权限。')
  console.log('公开读取的头像存储桶已创建。')
}
