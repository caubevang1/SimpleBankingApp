import { Card, Typography } from 'antd'

// Placeholder — form đăng ký sẽ implement ở bước sau
export default function RegisterPage() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <Card style={{ width: 400 }}>
        <Typography.Title level={3}>Đăng ký</Typography.Title>
        <Typography.Text type="secondary">
          Form đăng ký tài khoản sẽ được implement ở bước sau.
        </Typography.Text>
      </Card>
    </div>
  )
}
