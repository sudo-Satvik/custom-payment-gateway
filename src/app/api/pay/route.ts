export async function POST(request: Request) {
  const body = await request.json();
  const { transactionId } = body;

  const random = Math.random();

  if (random < 0.15) {
    await new Promise((resolve) => setTimeout(resolve, 8000));
    return Response.json({
      success: false,
      transactionId,
      message: 'Gateway timeout',
    });
  }

  if (random < 0.40) {
    const reasons = [
      'Insufficient funds',
      'Card declined by issuer',
      'Transaction limit exceeded',
      'Suspected fraud detected',
    ];
    const reason = reasons[Math.floor(Math.random() * reasons.length)];

    return Response.json({
      success: false,
      transactionId,
      message: reason,
    });
  }

  return Response.json({
    success: true,
    transactionId,
    message: 'Payment successful',
  });
}
