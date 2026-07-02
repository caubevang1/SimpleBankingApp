import { Card, Typography } from 'antd'

// Placeholder — form chuyển khoản (idempotency key, validate amount) ở bước sau
export default function TransferPage() {
  return (
    <div style={{ padding: 24 }}>
      <Typography.Title level={3}>Chuyển khoản</Typography.Title>
      <Card>
        <Typography.Text type="secondary">
          Form chuyển khoản nội bộ sẽ được implement ở bước sau.
        </Typography.Text>
      </Card>
    </div>
  )
}
