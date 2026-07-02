import { Card, Typography } from 'antd'

// Placeholder — hiển thị số dư & thông tin tài khoản (GET /accounts/me) ở bước sau
export default function DashboardPage() {
  return (
    <div style={{ padding: 24 }}>
      <Typography.Title level={3}>Dashboard</Typography.Title>
      <Card>
        <Typography.Text type="secondary">
          Số dư & thông tin tài khoản sẽ được implement ở bước sau.
        </Typography.Text>
      </Card>
    </div>
  )
}
