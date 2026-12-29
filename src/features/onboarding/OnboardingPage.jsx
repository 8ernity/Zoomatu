import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Bike,
  Zap,
  ShieldCheck,
  MapPin,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import PageHeader from '../../components/navigation/PageHeader.jsx';
import Badge from '../../components/common/Badge.jsx';
import partnerAvatar from '../../assets/partner-avatar.png';
import './Onboarding.css';

const DEMO_ZONES = [
  { id: 'zone_park_street', name: 'Park Street Zone' },
  { id: 'zone_ballygunge', name: 'Ballygunge Zone' },
  { id: 'zone_salt_lake', name: 'Salt Lake Sector V' },
  { id: 'zone_new_town', name: 'New Town Zone' },
  { id: 'zone_gariahat', name: 'Gariahat Zone' },
];

const VEHICLE_TYPES = [
  { id: 'TWO_WHEELER', label: '2-Wheeler', icon: Bike },
  { id: 'ELECTRIC_BIKE', label: 'E-Bike', icon: Zap },
  { id: 'BICYCLE', label: 'Bicycle', icon: Bike },
];

const LANGUAGE_OPTIONS = [
  { id: 'en-IN', label: 'English (India)' },
  { id: 'bn-IN', label: 'বাংলা (Preview)' },
  { id: 'hi-IN', label: 'हिन्दी (Preview)' },
];

function maskPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length < 3) return '+91 ••••• ••842';
  const last3 = digits.slice(-3);
  return `+91 ••••• ••${last3}`;
}

function maskRegistration(raw) {
  const cleaned = String(raw || '').trim().toUpperCase();
  if (!cleaned) return 'WB 02 •• ••47';
  const compact = cleaned.replace(/\s+/g, '');
  if (compact.length <= 4) return `•• •• ${compact}`;
  return `${compact.slice(0, 2)} ${compact.slice(2, 4)} •• ••${compact.slice(-2)}`;
}

/**
 * Compresses an uploaded image file to a small JPEG data URL (max 256px)
 * so it stays fast and fits comfortably inside demo localStorage.
 */
function resizeImageToDataUrl(file, maxSize = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Could not read image'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Could not load file'));
    reader.readAsDataURL(file);
  });
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { state, updatePartnerProfile, showToast } = useAppState();
  const fileInputRef = useRef(null);

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState(state.partner.displayName || '');
  const [phoneInput, setPhoneInput] = useState('');
  const [avatarPreview, setAvatarPreview] = useState(state.partner.avatarDataUrl || '');
  const [zoneId, setZoneId] = useState(state.partner.zoneId || 'zone_park_street');
  const [vehicleType, setVehicleType] = useState(state.partner.vehicle?.type || 'TWO_WHEELER');
  const [vehicleModel, setVehicleModel] = useState(state.partner.vehicle?.makeModel || 'Honda Activa 6G');
  const [vehicleReg, setVehicleReg] = useState('');
  const [language, setLanguage] = useState(state.partner.language || 'en-IN');
  const [errors, setErrors] = useState({});

  const selectedZone = DEMO_ZONES.find((z) => z.id === zoneId) || DEMO_ZONES[0];
  const selectedVehicle = VEHICLE_TYPES.find((v) => v.id === vehicleType) || VEHICLE_TYPES[0];

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.', 'error');
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setAvatarPreview(dataUrl);
      showToast('Profile photo updated (stored locally)', 'success');
    } catch {
      showToast('Could not process that photo. Try another image.', 'error');
    }
  };

  const handleNextStep1 = () => {
    const nextErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Enter your full name (at least 2 characters).';
    }
    const phoneDigits = phoneInput.replace(/\D/g, '');
    if (phoneInput.trim() && phoneDigits.length < 10) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number or leave blank for demo.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setStep(2);
    }
  };

  const handleFinish = () => {
    const trimmedName = fullName.trim();
    const firstName = trimmedName.split(/\s+/)[0] || trimmedName;
    const maskedPhone = phoneInput.trim() ? maskPhone(phoneInput) : state.partner.phoneMasked;
    const maskedReg = vehicleReg.trim()
      ? maskRegistration(vehicleReg)
      : state.partner.vehicle?.registrationMasked || 'WB 02 •• ••47';

    updatePartnerProfile({
      displayName: trimmedName,
      firstName,
      phoneMasked: maskedPhone,
      avatarDataUrl: avatarPreview || null,
      zoneId: selectedZone.id,
      zoneName: selectedZone.name,
      language,
      vehicle: {
        type: selectedVehicle.id,
        label: selectedVehicle.label,
        makeModel: vehicleModel.trim() || selectedVehicle.label,
        registrationMasked: maskedReg,
      },
    });

    navigate('/', { replace: true });
  };

  return (
    <div className="onboarding-shell">
      <PageHeader
        title={step === 1 ? 'Welcome to Zoomatu' : step === 2 ? 'Zone & Vehicle' : 'You’re All Set!'}
        subtitle={`Step ${step} of 3 · Quick demo profile setup`}
        right={
          step === 1 ? (
            <button
              type="button"
              className="btn btn--ghost"
              style={{ fontSize: 13 }}
              onClick={() => navigate('/', { replace: true })}
            >
              Skip
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--ghost"
              style={{ fontSize: 13 }}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              Back
            </button>
          )
        }
      >
        <div className="onboarding-progress" aria-label={`Onboarding step ${step} of 3`}>
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`onboarding-progress__bar${step >= n ? ' onboarding-progress__bar--active' : ''}`}
            />
          ))}
        </div>
      </PageHeader>

      <main className="page-main page-main--with-footer">
        {step === 1 && (
          <>
            <section className="card" aria-label="Profile photo and basic details">
              <div className="onboarding-avatar-wrap">
                <img
                  src={avatarPreview || partnerAvatar}
                  alt="Your profile photo preview"
                  className="onboarding-avatar-img"
                />
                <button
                  type="button"
                  className="onboarding-avatar-btn"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Upload profile photo"
                >
                  <Camera size={16} aria-hidden="true" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="sr-only"
                  aria-label="Choose profile photo file"
                />
              </div>

              <div className="row" style={{ justifyContent: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="btn--pill"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Choose Photo
                </button>
                {avatarPreview && (
                  <button
                    type="button"
                    className="btn--pill row"
                    style={{ color: 'var(--color-error)' }}
                    onClick={() => setAvatarPreview('')}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              <div className="onboarding-field">
                <label htmlFor="onb-name" className="onboarding-label">
                  Full Name *
                </label>
                <input
                  id="onb-name"
                  type="text"
                  className={`onboarding-input${errors.fullName ? ' onboarding-input--error' : ''}`}
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setErrors((prev) => ({ ...prev, fullName: '' }));
                  }}
                  placeholder="e.g., Sourav Mondal"
                  autoComplete="name"
                />
                {errors.fullName && (
                  <span className="onboarding-error" role="alert">{errors.fullName}</span>
                )}
              </div>

              <div className="onboarding-field">
                <label htmlFor="onb-phone" className="onboarding-label">
                  Phone Number (masked in app)
                </label>
                <input
                  id="onb-phone"
                  type="tel"
                  inputMode="tel"
                  className={`onboarding-input${errors.phone ? ' onboarding-input--error' : ''}`}
                  value={phoneInput}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    setErrors((prev) => ({ ...prev, phone: '' }));
                  }}
                  placeholder="e.g., 9876543210 (optional for demo)"
                  maxLength={14}
                />
                {errors.phone ? (
                  <span className="onboarding-error" role="alert">{errors.phone}</span>
                ) : (
                  <span className="text-secondary" style={{ fontSize: 12 }}>
                    Displayed masked as {phoneInput.trim() ? maskPhone(phoneInput) : state.partner.phoneMasked}. Full number is never stored.
                  </span>
                )}
              </div>
            </section>

            <div className="card card--compact card--success" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
              <ShieldCheck size={18} color="var(--color-on-success-soft)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <p className="text-success" style={{ fontSize: 12 }}>
                <strong>No Aadhaar, PAN, or KYC uploads needed.</strong> This is a demo setup stored locally on your device.
              </p>
            </div>
          </>
        )}

        {step === 2 && (
          <section className="card" aria-label="Zone, vehicle, and language">
            <div className="onboarding-field">
              <label htmlFor="onb-zone" className="onboarding-label">
                Preferred Delivery Zone
              </label>
              <select
                id="onb-zone"
                className="onboarding-input"
                value={zoneId}
                onChange={(e) => setZoneId(e.target.value)}
              >
                {DEMO_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="onboarding-field">
              <span className="onboarding-label">Vehicle Type</span>
              <div className="onboarding-option-grid">
                {VEHICLE_TYPES.map((vt) => {
                  const Icon = vt.icon;
                  const active = vehicleType === vt.id;
                  return (
                    <button
                      key={vt.id}
                      type="button"
                      className={`onboarding-option${active ? ' onboarding-option--active' : ''}`}
                      onClick={() => setVehicleType(vt.id)}
                      aria-pressed={active}
                    >
                      <Icon size={20} aria-hidden="true" />
                      <span>{vt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="onboarding-field">
              <label htmlFor="onb-model" className="onboarding-label">
                Vehicle Model (optional)
              </label>
              <input
                id="onb-model"
                type="text"
                className="onboarding-input"
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                placeholder="e.g., Honda Activa 6G"
              />
            </div>

            <div className="onboarding-field">
              <label htmlFor="onb-reg" className="onboarding-label">
                Vehicle Number (displayed masked)
              </label>
              <input
                id="onb-reg"
                type="text"
                className="onboarding-input"
                value={vehicleReg}
                onChange={(e) => setVehicleReg(e.target.value)}
                placeholder="e.g., WB02AB1247 (optional)"
                maxLength={14}
              />
              <span className="text-secondary" style={{ fontSize: 12 }}>
                Displayed as: {vehicleReg.trim() ? maskRegistration(vehicleReg) : state.partner.vehicle?.registrationMasked}
              </span>
            </div>

            <div className="onboarding-field">
              <label htmlFor="onb-lang" className="onboarding-label">
                App Language
              </label>
              <select
                id="onb-lang"
                className="onboarding-input"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="card" style={{ alignItems: 'center', textAlign: 'center', gap: 14, padding: '24px 18px' }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '999px',
                background: 'var(--color-success-soft)',
                color: 'var(--color-on-success-soft)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle2 size={30} aria-hidden="true" />
            </div>

            <img
              src={avatarPreview || partnerAvatar}
              alt={`${fullName} avatar preview`}
              style={{
                width: 78,
                height: 78,
                borderRadius: '999px',
                objectFit: 'cover',
                border: '2px solid var(--color-border)',
              }}
            />

            <div className="col" style={{ gap: 2 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>{fullName.trim()}</h2>
              <span className="text-secondary" style={{ fontSize: 13 }}>
                {phoneInput.trim() ? maskPhone(phoneInput) : state.partner.phoneMasked}
              </span>
            </div>

            <div className="row" style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Badge variant="primary" icon={MapPin}>{selectedZone.name}</Badge>
              <Badge variant="neutral" icon={Bike}>
                {vehicleModel.trim() || selectedVehicle.label}
              </Badge>
            </div>

            <p className="text-secondary" style={{ fontSize: 12, maxWidth: 290 }}>
              Your profile details stay locally in your browser for this Zoomatu demo. You can edit them anytime from Profile.
            </p>
          </section>
        )}
      </main>

      <footer className="sticky-footer sticky-footer--row">
        {step > 1 && (
          <button
            type="button"
            className="btn btn--secondary"
            style={{ flex: '0 0 34%' }}
            onClick={() => setStep((s) => s - 1)}
          >
            Back
          </button>
        )}
        <button
          type="button"
          className="btn btn--primary"
          style={{ flex: 1 }}
          onClick={() => {
            if (step === 1) handleNextStep1();
            else if (step === 2) setStep(3);
            else handleFinish();
          }}
        >
          <span>{step === 3 ? 'Start Delivering' : 'Continue'}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
}
