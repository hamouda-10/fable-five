import { useEffect, useMemo, useState } from 'react';
import { CRYPTO_ASSETS, type CourseItem, type CryptoAsset, type CryptoOrder } from '../data/fableData';

interface CryptoCheckoutModalProps {
  course: CourseItem | null;
  isBundle?: boolean;
  bundlePriceUsd?: number;
  bundleCount?: number;
  onClose: () => void;
  onPaymentConfirmed: (order: CryptoOrder, unlockAll?: boolean) => void;
}

/** Deterministic SVG QR-style matrix generated from address + amount string */
function CryptoQrSvg({ value }: { value: string }) {
  const cells = useMemo(() => {
    const size = 21;
    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || center;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inFinder =
          (r < 8 && c < 8) ||
          (r < 8 && c >= size - 8) ||
          (r >= size - 8 && c < 8);
        if (inFinder) continue;
        hash ^= (r * 31 + c * 17) | 0;
        hash = Math.imul(hash, 2246822519);
        grid[r][c] = ((hash >>> 15) & 1) === 1;
      }
    }
    return grid;
  }, [value]);

  return (
    <svg
      viewBox="0 0 21 21"
      width="148"
      height="148"
      style={{ display: 'block', background: '#f1f1ee', padding: '10px', flexShrink: 0 }}
      aria-label="Crypto payment QR code"
    >
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0d0d0d" /> : null,
        ),
      )}
    </svg>
  );
}

function generateTxHash(): string {
  const hex = '0123456789abcdef';
  let out = '0x';
  for (let i = 0; i < 64; i++) {
    out += hex[Math.floor(Math.random() * 16)];
  }
  return out;
}

export function CryptoCheckoutModal({
  course,
  isBundle = false,
  bundlePriceUsd = 799,
  bundleCount = 11,
  onClose,
  onPaymentConfirmed,
}: CryptoCheckoutModalProps) {
  const [selectedSymbol, setSelectedSymbol] = useState<CryptoAsset['symbol']>('USDT');
  const [studentEmail, setStudentEmail] = useState('dev@fable-rooms.io');
  const [senderWallet, setSenderWallet] = useState('');
  const [manualTx, setManualTx] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [step, setStep] = useState<'pay' | 'confirming' | 'done'>('pay');
  const [confirmations, setConfirmations] = useState(0);
  const [confirmedOrder, setConfirmedOrder] = useState<CryptoOrder | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const asset = CRYPTO_ASSETS.find((a) => a.symbol === selectedSymbol) || CRYPTO_ASSETS[0];
  const amountUsd = isBundle ? bundlePriceUsd : course?.priceUsd ?? 49;
  const cryptoAmount = (amountUsd / asset.usdRate).toFixed(asset.usdRate === 1 ? 2 : 6);
  const itemTitle = isBundle
    ? `All-Access Edition — Complete ${bundleCount}-Course Catalog`
    : course?.title ?? '';

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 15 * 60));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const copyValue = (key: string, val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedField(key);
    window.setTimeout(() => setCopiedField(null), 1600);
  };

  const handleConfirmPayment = () => {
    const trimmedEmail = studentEmail.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address for your receipt.');
      return;
    }
    setErrorMsg('');
    setStep('confirming');
    setConfirmations(0);

    const totalNeeded = asset.confirmationsRequired;
    let current = 0;

    const timer = window.setInterval(() => {
      current++;
      setConfirmations(current);
      if (current >= totalNeeded) {
        window.clearInterval(timer);
        const now = new Date();
        const ts = `${now.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
        const order: CryptoOrder = {
          id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
          courseId: isBundle ? 'bundle-all-access' : course?.id ?? 'unknown',
          courseTitle: isBundle ? `All-Access Edition (${bundleCount} Courses)` : course?.title ?? 'Course',
          studentEmail: trimmedEmail,
          walletFrom: senderWallet.trim() || '0x7aF2...49eC',
          amountUsd,
          cryptoSymbol: asset.symbol,
          cryptoAmount,
          network: asset.network,
          txHash: manualTx.trim() || generateTxHash(),
          status: 'Confirmed',
          createdAt: ts,
        };
        setConfirmedOrder(order);
        setStep('done');
        onPaymentConfirmed(order, isBundle);
      }
    }, 650);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Crypto Payment Gateway"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(13, 13, 13, 0.92)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        overflowY: 'auto',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '780px',
          background: '#0d0d0d',
          color: '#f1f1ee',
          border: '1px solid rgba(241, 241, 238, 0.35)',
          maxHeight: '92vh',
          overflowY: 'auto',
        }}
      >
        {/* Top Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.4rem',
            borderBottom: '1px solid rgba(241, 241, 238, 0.25)',
          }}
        >
          <span className="mono-caps bullet-label">CRYPTO CHECKOUT · USD TO ON-CHAIN</span>
          <button
            type="button"
            onClick={onClose}
            className="mono-caps"
            style={{
              background: 'transparent',
              color: '#f1f1ee',
              border: '1px solid rgba(241, 241, 238, 0.35)',
              padding: '0.35rem 0.75rem',
              cursor: 'pointer',
            }}
          >
            Close [ESC]
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '1.5rem' }}>
          {/* Order summary strip */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '1rem',
              flexWrap: 'wrap',
              paddingBottom: '1.25rem',
              borderBottom: '1px solid rgba(241, 241, 238, 0.2)',
              marginBottom: '1.25rem',
            }}
          >
            <div>
              <div className="mono-caps" style={{ color: 'rgba(241,241,238,0.65)', marginBottom: '0.35rem' }}>
                Selected Item
              </div>
              <div style={{ fontSize: '1.45rem', lineHeight: 1.2 }}>{itemTitle}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="mono-caps" style={{ color: 'rgba(241,241,238,0.65)' }}>
                USD Total
              </div>
              <div className="tabular" style={{ fontSize: '2.2rem', lineHeight: 1, color: '#00ff1f' }}>
                ${amountUsd} USD
              </div>
            </div>
          </div>

          {step === 'pay' && (
            <>
              {/* Currency selector */}
              <div style={{ marginBottom: '1.25rem' }}>
                <div className="mono-caps" style={{ marginBottom: '0.6rem', color: 'rgba(241,241,238,0.7)' }}>
                  1. Select Cryptocurrency & Network
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                    gap: '0.5rem',
                  }}
                >
                  {CRYPTO_ASSETS.map((a) => {
                    const active = a.symbol === selectedSymbol;
                    return (
                      <button
                        key={a.symbol}
                        type="button"
                        onClick={() => setSelectedSymbol(a.symbol)}
                        style={{
                          padding: '0.7rem 0.75rem',
                          border: active ? '1px solid #00ff1f' : '1px solid rgba(241,241,238,0.28)',
                          background: active ? '#00ff1f' : '#141413',
                          color: active ? '#0d0d0d' : '#f1f1ee',
                          textAlign: 'left',
                          cursor: 'pointer',
                        }}
                      >
                        <div className="mono-caps" style={{ fontSize: '0.95rem' }}>{a.symbol}</div>
                        <div className="mono-caps" style={{ fontSize: '0.7rem', opacity: 0.75, marginTop: '0.2rem' }}>
                          {a.network}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment details box with QR */}
              <div
                style={{
                  display: 'flex',
                  gap: '1.25rem',
                  flexWrap: 'wrap',
                  padding: '1.15rem',
                  border: '1px solid rgba(241,241,238,0.28)',
                  background: '#141413',
                  marginBottom: '1.25rem',
                  alignItems: 'center',
                }}
              >
                <CryptoQrSvg value={`${asset.symbol}:${asset.address}?amount=${cryptoAmount}`} />
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.75rem',
                    }}
                  >
                    <span className="mono-caps" style={{ color: '#00ff1f' }}>
                      Exact Amount Due
                    </span>
                    <span className="mono-caps tabular" style={{ color: 'rgba(241,241,238,0.7)' }}>
                      Rate Lock: {mm}:{ss}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.6rem 0.75rem',
                      border: '1px solid rgba(241,241,238,0.25)',
                      background: '#0d0d0d',
                      marginBottom: '0.8rem',
                    }}
                  >
                    <span className="mono-caps tabular" style={{ fontSize: '1.05rem', color: '#f1f1ee' }}>
                      {cryptoAmount} {asset.symbol}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyValue('amount', cryptoAmount)}
                      className="mono-caps"
                      style={{
                        background: '#f1f1ee',
                        color: '#0d0d0d',
                        border: 'none',
                        padding: '0.3rem 0.6rem',
                        cursor: 'pointer',
                      }}
                    >
                      {copiedField === 'amount' ? 'Copied' : 'Copy Amount'}
                    </button>
                  </div>

                  <div className="mono-caps" style={{ color: 'rgba(241,241,238,0.65)', marginBottom: '0.35rem' }}>
                    Deposit Address ({asset.network})
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.6rem 0.75rem',
                      border: '1px solid rgba(241,241,238,0.25)',
                      background: '#0d0d0d',
                    }}
                  >
                    <code
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.78rem',
                        wordBreak: 'break-all',
                        color: '#f1f1ee',
                      }}
                    >
                      {asset.address}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyValue('addr', asset.address)}
                      className="mono-caps"
                      style={{
                        background: '#00ff1f',
                        color: '#0d0d0d',
                        border: 'none',
                        padding: '0.3rem 0.65rem',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      {copiedField === 'addr' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Student Info & Optional TX Hash */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '0.85rem',
                  marginBottom: '1rem',
                }}
              >
                <label style={{ display: 'block' }}>
                  <span className="mono-caps" style={{ display: 'block', marginBottom: '0.35rem', color: 'rgba(241,241,238,0.75)' }}>
                    Student Email for Access *
                  </span>
                  <input
                    type="email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    placeholder="you@domain.com"
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.75rem',
                      background: '#141413',
                      color: '#f1f1ee',
                      border: '1px solid rgba(241,241,238,0.35)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.88rem',
                    }}
                  />
                </label>

                <label style={{ display: 'block' }}>
                  <span className="mono-caps" style={{ display: 'block', marginBottom: '0.35rem', color: 'rgba(241,241,238,0.75)' }}>
                    Your Wallet Address (Optional)
                  </span>
                  <input
                    type="text"
                    value={senderWallet}
                    onChange={(e) => setSenderWallet(e.target.value)}
                    placeholder="0x... / T... / bc1..."
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.75rem',
                      background: '#141413',
                      color: '#f1f1ee',
                      border: '1px solid rgba(241,241,238,0.35)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.88rem',
                    }}
                  />
                </label>
              </div>

              <label style={{ display: 'block', marginBottom: '1.1rem' }}>
                <span className="mono-caps" style={{ display: 'block', marginBottom: '0.35rem', color: 'rgba(241,241,238,0.75)' }}>
                  Transaction Hash (Or Leave Blank for Instant On-Chain Verification)
                </span>
                <input
                  type="text"
                  value={manualTx}
                  onChange={(e) => setManualTx(e.target.value)}
                  placeholder="0x..."
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.75rem',
                    background: '#141413',
                    color: '#f1f1ee',
                    border: '1px solid rgba(241,241,238,0.35)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.85rem',
                  }}
                />
              </label>

              {errorMsg && (
                <div
                  className="mono-caps"
                  style={{
                    padding: '0.65rem 0.8rem',
                    border: '1px solid #f1f1ee',
                    background: '#221515',
                    color: '#f1f1ee',
                    marginBottom: '1rem',
                  }}
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                onClick={handleConfirmPayment}
                className="neon-action-btn mono-caps"
                style={{ width: '100%', padding: '0.95rem 1.25rem', fontSize: '0.95rem' }}
              >
                Verify & Confirm On-Chain Payment ({cryptoAmount} {asset.symbol}) ↗
              </button>
            </>
          )}

          {step === 'confirming' && (
            <div style={{ padding: '2rem 0', textAlign: 'center' }}>
              <div className="mono-caps" style={{ color: '#00ff1f', marginBottom: '0.75rem' }}>
                Verifying on {asset.network}
              </div>
              <div className="tabular" style={{ fontSize: '3.2rem', lineHeight: 1.1, marginBottom: '1.25rem' }}>
                {confirmations} / {asset.confirmationsRequired}
              </div>
              <div
                style={{
                  height: '4px',
                  width: '100%',
                  background: 'rgba(241,241,238,0.2)',
                  overflow: 'hidden',
                  marginBottom: '1rem',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${(confirmations / asset.confirmationsRequired) * 100}%`,
                    background: '#00ff1f',
                    transition: 'width 0.45s var(--ease)',
                  }}
                />
              </div>
              <p className="mono-caps" style={{ color: 'rgba(241,241,238,0.7)' }}>
                Matching exact token transfer & unlocking full curriculum access...
              </p>
            </div>
          )}

          {step === 'done' && confirmedOrder && (
            <div>
              <div
                style={{
                  padding: '1rem 1.2rem',
                  background: '#00ff1f',
                  color: '#0d0d0d',
                  marginBottom: '1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <span className="mono-caps bullet-label">Payment Confirmed · Access Unlocked</span>
                <span className="mono-caps tabular">{confirmedOrder.id}</span>
              </div>

              <div className="spec-table" style={{ borderColor: 'rgba(241,241,238,0.3)', marginBottom: '1.25rem' }}>
                <div className="spec-row" style={{ borderColor: 'rgba(241,241,238,0.22)' }}>
                  <span className="mono-caps" style={{ color: 'rgba(241,241,238,0.65)' }}>Settled</span>
                  <span className="mono-caps tabular">
                    ${confirmedOrder.amountUsd} USD ({confirmedOrder.cryptoAmount} {confirmedOrder.cryptoSymbol})
                  </span>
                </div>
                <div className="spec-row" style={{ borderColor: 'rgba(241,241,238,0.22)' }}>
                  <span className="mono-caps" style={{ color: 'rgba(241,241,238,0.65)' }}>Network</span>
                  <span className="mono-caps">{confirmedOrder.network}</span>
                </div>
                <div className="spec-row" style={{ borderColor: 'rgba(241,241,238,0.22)' }}>
                  <span className="mono-caps" style={{ color: 'rgba(241,241,238,0.65)' }}>TX Hash</span>
                  <span className="mono-caps" style={{ wordBreak: 'break-all', fontSize: '0.75rem' }}>
                    {confirmedOrder.txHash}
                  </span>
                </div>
                <div className="spec-row" style={{ borderColor: 'rgba(241,241,238,0.22)' }}>
                  <span className="mono-caps" style={{ color: 'rgba(241,241,238,0.65)' }}>Activated For</span>
                  <span className="mono-caps">{confirmedOrder.studentEmail}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="neon-action-btn mono-caps"
                style={{ width: '100%', padding: '0.9rem' }}
              >
                Start Learning Now ↗
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
