'use client';

export default function GlobalError({ error, reset }) {
  return (
    <html>
      <body>
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <h2>حدث خطأ!</h2>
          <p>{error?.message || 'حدث خطأ غير متوقع'}</p>
          <button onClick={() => reset()}>إعادة المحاولة</button>
        </div>
      </body>
    </html>
  );
}
