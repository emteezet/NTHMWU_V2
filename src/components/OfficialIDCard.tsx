/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Practitioner, MembershipStatus } from "../types";
import { Shield, CheckCircle, AlertTriangle, XCircle, Printer, Download, Copy, RefreshCw } from "lucide-react";

// Reusable high-resolution SVG string models for both frontend React template and high-res print/render layout
const NTHMWU_SVG_STRING = `
<svg class="h-10 w-10 md:h-11 md:w-11 shrink-0" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
  <circle cx="60" cy="60" r="56" fill="#FFFFFF" stroke="#004D40" stroke-width="4.5" />
  <circle cx="60" cy="60" r="49" fill="#004D40" />
  <circle cx="60" cy="60" r="41" fill="none" stroke="#FFD54F" stroke-width="2" />
  <!-- Traditional healing plants & leaves centered -->
  <path d="M42 60 C 48 46, 60 44, 60 60 C 60 76, 48 74, 42 60 Z" fill="#81C784" stroke="#FFF" stroke-width="1.2"/>
  <path d="M78 60 C 72 46, 60 44, 60 60 C 60 76, 72 74, 78 60 Z" fill="#4CAF50" stroke="#FFF" stroke-width="1.2"/>
  <path d="M60 34 L60 86" stroke="#FFF" stroke-width="3" stroke-linecap="round"/>
  <circle cx="60" cy="60" r="30" fill="none" stroke="#FFF" stroke-width="1.5" stroke-dasharray="3,3"/>
</svg>
`;

const NIGERIA_COAT_OF_ARMS_STRING = `
<svg class="h-10 w-10 md:h-11 md:w-11 shrink-0" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
  <!-- Red Eagle (Federal Authority strength) -->
  <path d="M54 30 C54 22, 66 22, 66 30 L62 34 L58 34 Z" fill="#D32F2F" stroke="#B71C1C" stroke-width="0.5"/>
  <!-- Green and White wreath supporting the eagle -->
  <rect x="50" y="33" width="20" height="4" fill="#2E7D32" rx="1"/>
  <rect x="54" y="33" width="12" height="4" fill="#FFF"/>
  <!-- Shield - black base with a white Y (representing Rivers Niger & Benue) -->
  <path d="M48 38 C48 38, 48 66, 60 74 C72 66, 72 38, 72 38 Z" fill="#111111" stroke="#333" stroke-width="1"/>
  <path d="M60 38 L60 54 L51 65 M60 54 L69 65" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Side supporting White Horses (Dignity and Pride) -->
  <path d="M44 42 C33 42, 32 64, 45 68 L43 47 Z" fill="#ECEFF1" stroke="#CFD8DC" stroke-width="0.8"/>
  <path d="M76 42 C87 42, 88 64, 75 68 L77 47 Z" fill="#ECEFF1" stroke="#CFD8DC" stroke-width="0.8"/>
  <!-- Green ground base with flowers -->
  <path d="M34 73 C46 73, 52 77, 60 77 C68 77, 74 73, 86 73 C74 81, 46 81, 34 73 Z" fill="#2E7D32"/>
  <circle cx="50" cy="75" r="1.5" fill="#CE1126"/>
  <circle cx="70" cy="75" r="1.5" fill="#CE1126"/>
  <!-- Ribbon banner with National motto -->
  <path d="M38 79 Q60 83 82 79 L78 84 Q60 86 42 84 Z" fill="#FFEB3B" stroke="#F57F17" stroke-width="0.5"/>
  <text x="60" y="82.5" fill="#000" font-family="'Inter', sans-serif" font-size="3.5" font-weight="900" text-anchor="middle" letter-spacing="0.2">UNITY AND FAITH</text>
</svg>
`;

const BLUE_SIGNATURE_STRING = `
<svg class="h-8 w-24 text-blue-700 font-serif" viewBox="0 0 120 40" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 28 C28 14, 42 36, 58 18 C72 8, 82 32, 108 22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M22 24 Q38 8, 42 30 T68 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>
`;

interface OfficialIDCardProps {
  practitioner: Practitioner;
  onRefresh?: () => void;
}

export function OfficialIDCard({ practitioner, onRefresh }: OfficialIDCardProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [isDownloading, setIsDownloading] = useState(false);
  const [useNthmwuSvg, setUseNthmwuSvg] = useState(false);
  const [useCoatOfArmsSvg, setUseCoatOfArmsSvg] = useState(false);
  const [useSignatureImage, setUseSignatureImage] = useState(true);

  const verifyUrl = `${window.location.origin}/verify/${practitioner.registrationNumber}`;

  // Use appropriate Hausa traditional title mapping depending on the specialty 
  const getRankTitle = (specialty: string, state: string) => {
    const spec = specialty.toUpperCase();
    const st = state.toUpperCase();
    if (spec.includes("BONE SETTER") || spec.includes("BONESETTER")) {
      return `SARKIN DORO ${st} STATE`;
    }
    if (spec.includes("OBSTETRIC") || spec.includes("BIRTH") || spec.includes("MIDWIFE") || spec.includes("ATTENDANT")) {
      return `SARKIN UNGUWARZOMA ${st} STATE`;
    }
    return `SARKIN BORI ${st} STATE`; // Traditional title fallback representing traditional healing authority
  };

  const displayRank = getRankTitle(practitioner.specialty, practitioner.state);

  // Format Expiry Date to look matching the official card: "Apr 19, 2028"
  const formatExpiryDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch (e) {
      return dateStr;
    }
  };

  const displayExpiry = formatExpiryDate(practitioner.expiryDate);

  useEffect(() => {
    let active = true;
    async function fetchQR() {
      try {
        const response = await fetch(`/api/qrcode?text=${encodeURIComponent(verifyUrl)}`);
        if (response.ok) {
          const data = await response.json();
          if (active && data.dataUrl) {
            setQrCodeUrl(data.dataUrl);
          }
        }
      } catch (err) {
        console.error("Failed to fetch QR code:", err);
      }
    }
    fetchQR();
    return () => {
      active = false;
    };
  }, [verifyUrl]);

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>${practitioner.registrationNumber} - Official ID Card</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
            body {
              font-family: 'Inter', sans-serif;
              margin: 0;
              padding: 40px 20px;
              background-color: #f1f5f9;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
            }
            .no-print-container {
              margin-bottom: 30px;
              display: flex;
              gap: 12px;
            }
            .btn-action {
              padding: 10px 24px;
              background: #008751;
              color: white;
              border: none;
              cursor: pointer;
              font-weight: bold;
              border-radius: 8px;
              font-size: 13px;
              box-shadow: 0 4px 6px rgba(0,0,0,0.1);
              transition: background 0.2s;
            }
            .btn-action:hover {
              background: #007043;
            }
            @media print {
              .no-print-container { display: none; }
              body { padding: 0; background-color: transparent; }
            }
            .cards-layout {
              display: flex;
              flex-direction: column;
              gap: 40px;
              align-items: center;
            }
            
            /* High Detail Front Side representation (Standard 3.375" x 2.125" ratio, scaled proportionally) */
            .id-card-front {
              width: 480px;
              height: 303px;
              background: #ffffff;
              border: 3px solid #004D40;
              border-radius: 16px;
              box-sizing: border-box;
              box-shadow: 0 10px 25px rgba(0,40,20,0.15);
              overflow: hidden;
              position: relative;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
            }
            .card-header {
              padding: 10px 14px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              border-bottom: 1.5px solid #004D40;
              background: #F0FDF4;
            }
            .header-text-block {
              text-align: center;
              flex: 1;
              padding: 0 8px;
            }
            .union-title {
              font-size: 11px;
              font-weight: 800;
              color: #004D40;
              text-transform: uppercase;
              margin: 0;
              line-height: 1.25;
              letter-spacing: -0.1px;
            }
            .federation-sub {
              font-size: 7.5px;
              font-weight: 700;
              color: #A62626;
              text-transform: uppercase;
              margin: 1px 0 0 0;
              letter-spacing: 1px;
            }
            .blue-band {
              background: #0D47A1;
              color: #FFFFFF;
              font-size: 9.5px;
              font-weight: 900;
              text-align: center;
              padding: 3.5px 0;
              letter-spacing: 3.5px;
              text-transform: uppercase;
              border-top: 1px solid #0D47A1;
              border-bottom: 1px solid #0D47A1;
            }
            .card-body {
              display: flex;
              padding: 12px 14px;
              flex: 1;
              gap: 14px;
              background-image: radial-gradient(circle at 50% 50%, rgba(0, 77, 64, 0.02) 0%, transparent 80%);
              position: relative;
              overflow: hidden;
            }
            .photo-frame {
              width: 86px;
              height: 116px;
              border: 2.5px solid #CE1126;
              border-radius: 4px;
              box-sizing: border-box;
              overflow: hidden;
              background-color: #f8fafc;
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
              margin-top: 4px;
              position: relative;
              z-index: 10;
            }
            .photo-frame img {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }
            .no-photo-text {
              font-size: 8px;
              color: #94a3b8;
              font-weight: bold;
              text-transform: uppercase;
              text-align: center;
            }
            .info-fields {
              flex: 1;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              padding: 6px 0;
              box-sizing: border-box;
              position: relative;
              z-index: 10;
            }
            .field-row {
              display: flex;
              align-items: baseline;
              font-size: 9.5px;
              line-height: 1.25;
            }
            .field-lbl {
              font-weight: 800;
              color: #1e293b;
              text-transform: uppercase;
              width: 90px;
              flex-shrink: 0;
            }
            .field-val {
              font-weight: 900;
              color: #004D40;
              text-transform: uppercase;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            .qr-wrapper {
              width: 82px;
              height: 82px;
              border: 2.5px solid #008751;
              background: #FFFFFF;
              padding: 4px;
              border-radius: 6px;
              box-sizing: border-box;
              display: flex;
              align-items: center;
              justify-content: center;
              margin-top: 18px;
              box-shadow: 2px 2px 5px rgba(0,0,0,0.05);
              position: relative;
              z-index: 10;
            }
            .qr-wrapper img {
              width: 100%;
              height: 100%;
            }
            .bottom-ribbon {
              background: #ffffff;
              border-top: 1.5px solid #004D40;
              padding: 6px 0;
              text-align: center;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
            }
            .bottom-lbl {
              font-size: 8px;
              font-weight: 800;
              color: #64748b;
              text-transform: uppercase;
              margin: 0;
              letter-spacing: 0.5px;
              line-height: 1;
            }
            .bottom-val {
              font-size: 11px;
              font-weight: 900;
              font-family: 'Courier New', monospace;
              color: #CE1126;
              margin: 2px 0 0 0;
              letter-spacing: 1px;
              line-height: 1;
            }
            
            /* High Detail Back Side representation */
            .id-card-back {
              width: 480px;
              height: 303px;
              background: #ffffff;
              border: 3px solid #004D40;
              border-radius: 16px;
              box-sizing: border-box;
              overflow: hidden;
              box-shadow: 0 10px 25px rgba(0,40,20,0.15);
              position: relative;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
            }
            .back-header {
              background: #002414;
              padding: 8px 12px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              border-bottom: 2px solid #004D40;
            }
            .back-header-title {
              font-size: 8.5px;
              font-weight: 900;
              color: #ffffff;
              text-transform: uppercase;
              letter-spacing: 1.2px;
              text-align: center;
              flex: 1;
              margin: 0;
            }
            .back-header-subtitle {
              font-size: 6px;
              color: #cbd5e1;
              text-align: center;
              margin-top: 1px;
              font-weight: 500;
              letter-spacing: 0.5px;
            }
            .back-body {
              padding: 16px 20px;
              flex: 1;
              display: flex;
              flex-direction: column;
              justify-content: center;
              gap: 12px;
              background-image: radial-gradient(circle at 50% 50%, rgba(0, 77, 64, 0.01) 0%, transparent 80%);
              position: relative;
              overflow: hidden;
            }
            .notice-section {
              font-size: 8.5px;
              line-height: 1.45;
              position: relative;
              z-index: 10;
            }
            .notice-sec-title {
              color: #CE1126;
              font-weight: 950;
              text-transform: uppercase;
              letter-spacing: 0.8px;
              margin: 0 0 4px 0;
              font-size: 9px;
            }
            .notice-sec-body {
              color: #334155;
              font-weight: 700;
              margin: 0;
            }
            .notice-sec-body p {
              margin: 0 0 1.5px 0;
            }
            .faded-watermark {
              width: 140px;
              height: 140px;
              opacity: 0.055;
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              pointer-events: none;
              z-index: 0;
            }
            .back-divider {
              height: 1.5px;
              background-color: #cbd5e1;
              margin-top: auto;
            }
            .back-footer {
              display: flex;
              justify-content: center;
              align-items: flex-end;
              padding: 8px 18px 10px 18px;
              background: #fafafa;
              position: relative;
            }
            .back-id-area {
              display: none;
            }
            .sig-holder {
              display: flex;
              flex-direction: column;
              align-items: center;
              text-align: center;
              position: relative;
              z-index: 10;
            }
            .sig-line {
              width: 105px;
              border-top: 1.5px solid #1e293b;
              margin-top: 2px;
              padding-top: 1.5px;
            }
            .sig-title {
              font-size: 6.5px;
              font-weight: 900;
              color: #1e293b;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              background: #004D40;
              color: white;
              padding: 1.5px 6px;
              border-radius: 2px;
            }
            .svg-wrap svg {
              display: block;
            }
            .logo-shrink svg {
              transform: scale(0.65);
              transform-origin: center;
            }
          </style>
        </head>
        <body>
          <div class="no-print-container">
            <button class="btn-action" onclick="window.print()">Print Official Credentials</button>
            <button class="btn-action" style="background:#475569;" onclick="window.close()">Close Preview</button>
          </div>
          
          <div class="cards-layout">
            <!-- FRONT SIDE -->
            <div class="id-card-front">
              <div class="card-header">
                <div class="svg-wrap" style="display: flex; align-items: center; justify-content: center;">
                  <img src="/nthmwu_logo.png" style="height: 40px; width: 40px; object-fit: contain; display: block;" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
                  <div style="display: none;">${NTHMWU_SVG_STRING}</div>
                </div>
                <div class="header-text-block">
                  <h1 class="union-title">Nigerian Traditional Herbal Medicine Workers Union</h1>
                  <p class="federation-sub">Federal Republic of Nigeria</p>
                </div>
                <div class="svg-wrap" style="display: flex; align-items: center; justify-content: center;">
                  <img src="/coat_of_arms.png" style="height: 40px; width: 40px; object-fit: contain; display: block;" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
                  <div style="display: none;">${NIGERIA_COAT_OF_ARMS_STRING}</div>
                </div>
              </div>
              
              <div class="blue-band">membership id card</div>
              
              <div class="card-body">
                <img src="/nthmwu_logo.png" class="faded-watermark" onerror="this.src='data:image/svg+xml;utf8,${encodeURIComponent(NTHMWU_SVG_STRING)}';" />
                <div class="photo-frame">
                  ${
                    practitioner.passportPhoto 
                    ? `<img src="${practitioner.passportPhoto}" />`
                    : `<div class="no-photo-text">PASSPORT<br/>Required</div>`
                  }
                </div>
                
                <div class="info-fields">
                  <div class="field-row">
                    <span class="field-lbl">FIRST NAME:</span>
                    <span class="field-val" style="color:#004D40">${practitioner.firstName.toUpperCase().startsWith("DR") ? "" : "DR. "}${practitioner.firstName.toUpperCase()}</span>
                  </div>
                  <div class="field-row">
                    <span class="field-lbl">SURNAME:</span>
                    <span class="field-val">${practitioner.surname.toUpperCase()}</span>
                  </div>
                  <div class="field-row">
                    <span class="field-lbl">GENDER:</span>
                    <span class="field-val">${practitioner.gender.toUpperCase().startsWith("M") ? "M" : "F"}</span>
                  </div>
                  <div class="field-row">
                    <span class="field-lbl">RANK:</span>
                    <span class="field-val" style="font-weight: 900; color:#004D40">${displayRank}</span>
                  </div>
                  <div class="field-row">
                    <span class="field-lbl">STATE:</span>
                    <span class="field-val">${practitioner.state.toUpperCase()}</span>
                  </div>
                  <div class="field-row">
                    <span class="field-lbl">EXPIRY DATE:</span>
                    <span class="field-val" style="color:#A62626">${displayExpiry}</span>
                  </div>
                </div>
                
                <div class="qr-wrapper">
                  ${
                    qrCodeUrl 
                    ? `<img src="${qrCodeUrl}" />`
                    : `<div style="font-size: 6px; color: #94a3b8;">SECURE QR</div>`
                  }
                </div>
              </div>
              
              <div class="bottom-ribbon">
                <p class="bottom-lbl">Member ID</p>
                <p class="bottom-val">${practitioner.registrationNumber}</p>
              </div>
            </div>

            <!-- BACK SIDE -->
            <div class="id-card-back">
              <div class="back-header">
                <div class="logo-shrink" style="width: 25px; height: 25px; display: flex; align-items: center; justify-content: left;">
                  <img src="/nthmwu_logo.png" style="height: 25px; width: 25px; object-fit: contain; display: block;" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
                  <div style="display: none;">${NTHMWU_SVG_STRING}</div>
                </div>
                <div class="back-header-title">
                  NIGERIAN TRADITIONAL HERBAL MEDICINE WORKERS UNION
                  <div class="back-header-subtitle">Membership ID Card • Back</div>
                </div>
                <div class="logo-shrink" style="width: 25px; height: 25px; display: flex; align-items: center; justify-content: right;">
                  <img src="/coat_of_arms.png" style="height: 25px; width: 25px; object-fit: contain; display: block;" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
                  <div style="display: none;">${NIGERIA_COAT_OF_ARMS_STRING}</div>
                </div>
              </div>
              
              <div class="back-body">
                <img src="/nthmwu_logo.png" class="faded-watermark" onerror="this.src='data:image/svg+xml;utf8,${encodeURIComponent(NTHMWU_SVG_STRING)}';" />
                
                <div class="notice-section">
                  <p class="notice-sec-title">IMPORTANT NOTICE</p>
                  <div class="notice-sec-body">
                    <p>This card remains the property of NTHMWU.</p>
                    <p>If found, return to the nearest police station or union branch office.</p>
                    <p>Members must present this card on request.</p>
                  </div>
                </div>
                
                <div class="notice-section">
                  <p class="notice-sec-title">MEMBER IDENTIFICATION & CONTACT</p>
                  <div class="notice-sec-body">
                    <p>Phone: +234 906 520 5771</p>
                    <p>Email: info@nthmwu.ng</p>
                    <p>Address: No. 14/16 Jedo Mass Housing Estate, Abuja</p>
                    <p style="font-family:'Courier New', monospace; font-size: 10px; font-weight: 900; color: #CE1126; margin: 5px 0 0 0; letter-spacing: 0.5px;">UNION MEMBER ID: ${practitioner.registrationNumber}</p>
                  </div>
                </div>
              </div>
              
              <div class="back-divider"></div>
              
              <div class="back-footer">
                <div class="sig-holder">
                  <div style="margin-top: -10px; margin-bottom: -4px; height: 32px; display: flex; align-items: center; justify-content: center;">
                    <img src="/signature.png" style="height: 32px; max-height: 32px; width: auto; max-width: 120px; object-fit: contain; display: block;" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
                    <div style="display: none;">${BLUE_SIGNATURE_STRING}</div>
                  </div>
                  <div class="sig-line"></div>
                  <span class="sig-title">NATIONAL CHAIRMAN</span>
                </div>
              </div>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleSimulateDownload = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      alert(`Success: Standard ID Card credentials file compiled successfully. Ready for secure single-pass card production.`);
    }, 1200);
  };

  const copyRegNumber = () => {
    navigator.clipboard.writeText(practitioner.registrationNumber);
    alert(`Copied Union ID number to clipboard: ${practitioner.registrationNumber}`);
  };

  const statusBadgeColor = (status: MembershipStatus) => {
    switch (status) {
      case MembershipStatus.ACTIVE:
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case MembershipStatus.EXPIRED:
        return "bg-rose-50 text-rose-700 border-rose-200";
      case MembershipStatus.SUSPENDED:
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs max-w-4xl mx-auto" id="id-card-wrapper">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-100 pb-4 mb-6" id="id-card-meta">
        <div>
          <h3 className="text-sm font-display font-semibold text-slate-900 flex items-center gap-2" id="card-heading-title">
            <span>Printed PVC Membership Credentials</span>
            <span className={`text-[10px] px-2.5 py-0.5 rounded-full border ${statusBadgeColor(practitioner.status)} font-bold font-mono`} id="card-status-badge">
              {practitioner.status}
            </span>
          </h3>
          <p className="text-xs text-slate-500 font-mono mt-1" id="card-reg-sub">
            Reg Suffix: <span className="font-semibold text-[#CE1126]">{practitioner.registrationNumber}</span>
          </p>
        </div>
        
        <div className="flex items-center gap-2 mt-4 md:mt-0" id="card-action-bar">
          <button 
            onClick={copyRegNumber}
            className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-slate-600 text-xs flex items-center gap-1.5"
            title="Copy Registration Number"
            id="btn-copy-reg"
          >
            <Copy className="w-4 h-4" />
            <span className="hidden sm:inline font-medium">Copy Number</span>
          </button>
          
          <button 
            onClick={handlePrint}
            className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-slate-700 text-xs flex items-center gap-1.5 font-semibold"
            id="btn-print-card"
          >
            <Printer className="w-4 h-4 text-[#008751]" />
            <span>Print PVC</span>
          </button>

          <button 
            onClick={handleSimulateDownload}
            disabled={isDownloading}
            className="p-2 bg-[#0B1E36] hover:bg-[#112D55] disabled:bg-slate-400 text-white rounded-lg transition text-xs flex items-center gap-1.5 font-semibold"
            id="btn-export-pvc"
          >
            <Download className="w-4 h-4" />
            <span>{isDownloading ? "Exporting..." : "Download (PNG/PDF)"}</span>
          </button>

          {onRefresh && (
            <button 
              onClick={onRefresh}
              className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-500"
              title="Refresh Card"
              id="btn-refresh-card"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Grid containing front and back sides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center p-2" id="id-card-sides-container">
        
        {/* FRONT SIDE CARD (CR80 Standard PVC Ratio - approx 350x220px on screens) */}
        <div className="flex flex-col items-center" id="front-card-wrap">
          <p className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider font-mono">Front Side (CR80 Standard)</p>
          
          <div 
            className="w-full max-w-[380px] aspect-[1.586/1] bg-white border-2 border-[#004D40] rounded-xl overflow-hidden relative shadow-md flex flex-col justify-between"
            id="pvc-front"
          >
            {/* Header */}
            <div className="bg-[#F0FDF4] px-3 py-1.5 flex items-center justify-between border-b border-[#004D40] relative" id="front-header">
              {/* NTHMWU Logo SVG */}
              {!useNthmwuSvg ? (
                <img 
                  src="/nthmwu_logo.png" 
                  alt="NTHMWU Logo" 
                  className="w-8 h-8 object-contain flex-shrink-0" 
                  onError={() => setUseNthmwuSvg(true)}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div 
                  className="w-8 h-8 flex-shrink-0" 
                  dangerouslySetInnerHTML={{ __html: NTHMWU_SVG_STRING.replace('h-10 w-10 md:h-12 md:w-12', 'h-8 w-8') }}
                />
              )}
              <div className="leading-tight text-center flex-1 px-1.5">
                <p className="text-[7.5px] font-extrabold text-[#004D40] tracking-tight uppercase m-0 leading-tight">Nigerian Traditional Herbal Medicine Workers Union</p>
                <span className="text-[5px] text-[#A62626] font-bold tracking-widest leading-none block mt-0.5 uppercase">Federal Republic of Nigeria</span>
              </div>
              {/* Coat of arms SVG */}
              {!useCoatOfArmsSvg ? (
                <img 
                  src="/coat_of_arms.png" 
                  alt="Coat of Arms" 
                  className="w-8 h-8 object-contain flex-shrink-0" 
                  onError={() => setUseCoatOfArmsSvg(true)}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div 
                  className="w-8 h-8 flex-shrink-0"
                  dangerouslySetInnerHTML={{ __html: NIGERIA_COAT_OF_ARMS_STRING.replace('h-10 w-10 md:h-12 md:w-12', 'h-8 w-8') }}
                />
              )}
            </div>

            {/* Blue Band */}
            <div className="bg-[#0D47A1] text-white text-[7px] font-black text-center py-0.5 tracking-[0.25em] uppercase">
              membership id card
            </div>

            {/* Card Body */}
            <div className="flex px-3 py-2 gap-3 flex-1 relative items-start bg-slate-50/50 overflow-hidden" id="front-body">
              {/* Centralized watermark of the union logo */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0" id="front-watermark-wrap">
                {!useNthmwuSvg ? (
                  <img 
                    src="/nthmwu_logo.png" 
                    alt="" 
                    className="w-24 h-24 object-contain opacity-[0.055]" 
                    onError={() => setUseNthmwuSvg(true)}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div 
                    className="w-24 h-24 opacity-[0.055]" 
                    dangerouslySetInnerHTML={{ __html: NTHMWU_SVG_STRING.replace('h-10 w-10 md:h-12 md:w-12', 'w-full h-full') }}
                  />
                )}
              </div>

              {/* Photo Box with bold red border */}
              <div className="w-[62px] h-[84px] border-2 border-[#CE1126] rounded-sm bg-white overflow-hidden flex items-center justify-center flex-shrink-0 relative z-10 shadow-2xs" id="front-photo-container">
                {practitioner.passportPhoto ? (
                  <img 
                     src={practitioner.passportPhoto} 
                    alt="Practitioner Passport" 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-[6px] text-slate-400 text-center uppercase p-1">No Photo</div>
                )}
              </div>

              {/* Information aligned with generous, balanced spacing */}
              <div className="flex-1 flex flex-col justify-between h-full py-1 relative z-10" id="front-info">
                <div className="text-[7.5px] flex leading-none items-center" id="f-row-firstname">
                  <span className="font-extrabold text-slate-500 w-[55px] shrink-0">FIRST NAME:</span>
                  <span className="font-black text-[#004D40] truncate">
                    {practitioner.firstName.toUpperCase().startsWith("DR") ? "" : "DR. "}{practitioner.firstName.toUpperCase()}
                  </span>
                </div>
                
                <div className="text-[7.5px] flex style-none items-center" id="f-row-surname">
                  <span className="font-extrabold text-slate-500 w-[55px] shrink-0">SURNAME:</span>
                  <span className="font-black text-[#004D40] truncate">{practitioner.surname.toUpperCase()}</span>
                </div>

                <div className="text-[7.5px] flex leading-none items-center" id="f-row-gender">
                  <span className="font-extrabold text-slate-500 w-[55px] shrink-0">GENDER:</span>
                  <span className="font-black text-[#004D40]">
                    {practitioner.gender.toUpperCase().startsWith("M") ? "M" : "F"}
                  </span>
                </div>

                <div className="text-[7.5px] flex leading-none items-center" id="f-row-rank">
                  <span className="font-extrabold text-slate-500 w-[55px] shrink-0">RANK:</span>
                  <span className="font-black text-[#004D40] truncate" title={displayRank}>
                    {displayRank}
                  </span>
                </div>

                <div className="text-[7.5px] flex leading-none items-center" id="f-row-state">
                  <span className="font-extrabold text-slate-500 w-[55px] shrink-0">STATE:</span>
                  <span className="font-black text-[#004D40] truncate">{practitioner.state.toUpperCase()}</span>
                </div>

                <div className="text-[7.5px] flex leading-none items-center" id="f-row-expiry">
                  <span className="font-extrabold text-slate-550 w-[55px] shrink-0">EXPIRY DATE:</span>
                  <span className="font-black text-rose-700">{displayExpiry}</span>
                </div>
              </div>

              {/* QR Code */}
              <div className="w-[50px] h-[50px] border-2 border-[#008751] bg-white rounded p-1 flex items-center justify-center flex-shrink-0 mt-3 shadow-xs relative z-10" id="front-qr">
                {qrCodeUrl ? (
                  <img src={qrCodeUrl} alt="QR Code" className="w-full h-full" referrerPolicy="no-referrer" />
                ) : (
                  <div className="text-[4px] text-slate-400">QR</div>
                )}
              </div>
            </div>

            {/* Bottom Status Ribbon (Member ID Display) */}
            <div className="bg-white border-t border-[#004D40] py-1 flex flex-col items-center justify-center text-center relative" id="front-footer">
              <span className="text-[6.5px] font-extrabold text-slate-500 uppercase tracking-wider leading-none">
                Member ID
              </span>
              <span className="text-[9px] font-mono font-black text-[#CE1126] tracking-widest mt-[2px] leading-none">
                {practitioner.registrationNumber}
              </span>
            </div>
          </div>
        </div>
 
        {/* BACK SIDE CARD */}
        <div className="flex flex-col items-center" id="back-card-wrap">
          <p className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider font-mono">Back Side (Terms & Verification)</p>
 
          <div 
            className="w-full max-w-[380px] aspect-[1.586/1] bg-white border-2 border-[#004D40] rounded-xl overflow-hidden relative shadow-md flex flex-col justify-between"
            id="pvc-back"
          >
            {/* Header dark green badge with nested logo triggers */}
            <div className="bg-[#002414] px-3 py-1.5 flex items-center justify-between border-b-2 border-[#004D40]" id="back-head">
              {!useNthmwuSvg ? (
                <img 
                  src="/nthmwu_logo.png" 
                  alt="NTHMWU" 
                  className="w-5 h-5 object-contain flex-shrink-0 grayscale brightness-200" 
                  onError={() => setUseNthmwuSvg(true)}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div 
                  className="w-5 h-5 flex-shrink-0" 
                  dangerouslySetInnerHTML={{ __html: NTHMWU_SVG_STRING.replace('h-10 w-10 md:h-12 md:w-12', 'h-5 w-5').replace('#004D40', '#FFFFFF') }}
                />
              )}
              <div className="text-center flex-1 px-2">
                <p className="text-[6.5px] font-black text-white m-0 leading-none">NIGERIAN TRADITIONAL HERBAL MEDICINE WORKERS UNION</p>
                <span className="text-[4px] text-slate-300 font-medium tracking-wide m-0 leading-none block mt-[2px]">Membership ID Card • Back</span>
              </div>
              {!useCoatOfArmsSvg ? (
                <img 
                  src="/coat_of_arms.png" 
                  alt="Coat of Arms" 
                  className="w-5 h-5 object-contain flex-shrink-0" 
                  onError={() => setUseCoatOfArmsSvg(true)}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div 
                  className="w-5 h-5 flex-shrink-0"
                  dangerouslySetInnerHTML={{ __html: NIGERIA_COAT_OF_ARMS_STRING.replace('h-10 w-10 md:h-12 md:w-12', 'h-5 w-5') }}
                />
              )}
            </div>
 
            {/* Back Body Terms */}
            <div className="p-4 flex-1 flex flex-col gap-3 relative bg-white overflow-hidden justify-center" id="back-body-content">
              {/* Centralized watermark of the union logo */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0" id="back-watermark-wrap">
                {!useNthmwuSvg ? (
                  <img 
                    src="/nthmwu_logo.png" 
                    alt="" 
                    className="w-24 h-24 object-contain opacity-[0.055]" 
                    onError={() => setUseNthmwuSvg(true)}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div 
                    className="w-24 h-24 opacity-[0.055]" 
                    dangerouslySetInnerHTML={{ __html: NTHMWU_SVG_STRING.replace('h-10 w-10 md:h-12 md:w-12', 'w-full h-full') }}
                  />
                )}
              </div>
 
              <div className="text-[6.5px] space-y-0.5 relative z-10" id="back-text-notice">
                <p className="font-extrabold text-[#CE1126] text-[7.5px] uppercase tracking-wider mb-0.5">IMPORTANT NOTICE</p>
                <div className="text-slate-700 font-bold space-y-[1px]">
                  <p>• This card remains the property of NTHMWU.</p>
                  <p>• If found, return to the nearest police station or union branch office.</p>
                  <p>• Members must present this card on request.</p>
                </div>
              </div>
 
              <div className="text-[6.5px] space-y-0.5 relative z-10" id="back-text-contact">
                <p className="font-extrabold text-[#CE1126] text-[7.5px] uppercase tracking-wider mb-0.5 font-sans">MEMBER IDENTIFICATION & CONTACT</p>
                <div className="text-slate-700 font-bold space-y-[1px]">
                  <p>• Phone: +234 906 520 5771</p>
                  <p>• Email: info@nthmwu.ng</p>
                  <p>• Address: No. 14/16 Jedo Mass Housing Estate, Abuja</p>
                  <p className="text-[#CE1126] text-[8px] font-black font-mono tracking-wider pt-0.5">MEMBER ID: {practitioner.registrationNumber}</p>
                </div>
              </div>
            </div>
 
            {/* Divider line above signature */}
            <div className="h-[1px] bg-slate-200"></div>
 
            {/* Bottom Panel containing signature & member code */}
            <div className="bg-slate-50/80 px-3 py-1.5 flex justify-center items-end border-t border-slate-100" id="back-footer">
              {/* Stylized blue signature and title block */}
              <div className="flex flex-col items-center select-none" id="back-chairman-sig">
                <div className="h-8 flex items-center justify-center mt-[-4px] mb-[2px]">
                  {useSignatureImage ? (
                    <img 
                      src="/signature.png" 
                      alt="National Chairman Signature" 
                      className="h-8 max-h-8 object-contain" 
                      onError={() => setUseSignatureImage(false)}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div 
                      className="mb-[-6px]"
                      dangerouslySetInnerHTML={{ __html: BLUE_SIGNATURE_STRING }}
                    />
                  )}
                </div>
                <div className="w-[85px] border-t border-slate-600 pt-[1.5px] text-center mt-[1px]">
                  <span className="text-[5px] bg-[#004D40] text-white px-2 py-[0.5px] rounded-xs uppercase tracking-wider font-extrabold leading-none font-sans">
                    NATIONAL CHAIRMAN
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Helpful Info Notice */}
      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 mt-6 flex gap-3 text-slate-600 text-xs" id="pvc-terms-note">
        <Shield className="w-5 h-5 text-[#CE1126] shrink-0 mt-0.5 animate-pulse" />
        <div className="space-y-1" id="notice-explainer">
          <p className="font-semibold text-slate-900">National PVC Card Issuance System Notice</p>
          <p>These credentials conform to standard physical CR80 dimensions suitable for standard laminators or card-dispensing printers. The dynamically matched QR code allows regulatory officers and the public to query the central database in real time for validity verification.</p>
        </div>
      </div>
    </div>
  );
}
