import { Card, Typography } from 'antd'

// Placeholder — form đăng nhập sẽ implement ở bước sau
export default function LoginPage() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <Card style={{ width: 400 }}>
        <Typography.Title level={3}>Đăng nhập</Typography.Title>
        <Typography.Text type="secondary">
          Form đăng nhập (email + mật khẩu) sẽ được implement ở bước sau.
        </Typography.Text>
      </Card>
    </div>
  )
}
