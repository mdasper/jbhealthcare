import { saveAppointmentToSanity } from '../services/leadService';
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Calendar, Clock, User, Phone, Stethoscope, MessageSquare, CheckCircle, Shield } from 'lucide-react';
import { client } from '../sanity';

const Appointment = () => {
  const location = useLocation();
  const passedState = location.state || {};

  const [settings, setSettings] = useState(null);
  const [pageData, setPageData] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const [dateError, setDateError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Local date formatter for accurate IST dates
  const getLocalDateString = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayObj = new Date();
  const minDate = getLocalDateString(todayObj);
  const maxDateObj = new Date(todayObj);
  maxDateObj.setDate(todayObj.getDate() + 3);
  const maxDate = getLocalDateString(maxDateObj);

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    phone: '',
    department: passedState.department || '',
    doctor: passedState.doctorName || '',
    type: 'In-Person',
    date: '',
    message: passedState.symptomNote || ''
  });

  useEffect(() => {
    if (passedState.department || passedState.doctorName || passedState.symptomNote) {
      setFormData(prev => ({
        ...prev,
        department: passedState.department || prev.department,
        doctor: passedState.doctorName || prev.doctor,
        message: passedState.symptomNote || prev.message
      }));
    }
  }, [passedState.department, passedState.doctorName, passedState.symptomNote]);

  useEffect(() => {
    client.fetch(`*[_type == "siteSettings"][0]`).then((data) => {
      setSettings(data);
    }).catch(console.error);

    client.fetch(`*[_type == "appointmentPage"][0]`).then((data) => {
      if (data) setPageData(data);
    }).catch(console.error);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'date') {
      if (value && (value < minDate || value > maxDate)) {
        setDateError('Appointments can only be booked for today and the next 3 days.');
      } else {
        setDateError('');
      }
    }
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!agreed || isSubmitting) return;

    if (formData.date < minDate || formData.date > maxDate) {
      setDateError('Please choose a date within the next 3 days.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Instantly save to Sanity CMS database
      await saveAppointmentToSanity(formData);

      setIsSubmitted(true);

      // 2. Open WhatsApp confirmation for the patient
      const whatsappNumber = '919345510905';
      let text = `*🏥 JB Healthcare - Appointment Booking*\n\n`;
      text += `*Patient Name:* ${formData.name}\n`;
      if (formData.age !== '' && formData.age !== undefined) {
        text += `*Age:* ${formData.age}\n`;
      }
      text += `*Phone:* ${formData.phone}\n`;
      text += `*Consultation Type:* ${formData.type}\n`;
      text += `*Department:* ${formData.department}\n`;
      if (formData.doctor) {
        text += `*Preferred Doctor:* ${formData.doctor}\n`;
      }
      text += `*Preferred Date:* ${formData.date}\n`;
      
      if (formData.type === 'Online Consultation') {
        text += `*Preferred Time:* 12:00 PM - 12:30 PM (Fixed)\n`;
      }
      
      if (formData.message) {
        text += `*Notes:* ${formData.message}\n`;
      }
      
      window.open(`https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodeURIComponent(text)}`, '_blank');
    } catch (err) {
      console.error('Submission error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-transition" style={{ backgroundColor: 'var(--secondary)', minHeight: '100vh' }}>
      
      {/* Premium Hero Section */}
      <section style={{ 
        padding: '160px 0 200px', 
        background: 'linear-gradient(rgba(0, 180, 216, 0.92), rgba(0, 140, 190, 0.94)), url(https://images.unsplash.com/photo-1516549655169-df83a0774514?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'var(--white)'
      }}>
        <div className="container text-center" data-aos="fade-up">
          <h1 style={{ color: '#FFFFFF', fontSize: '3.5rem', marginBottom: '20px', letterSpacing: '1px', fontWeight: '800', textShadow: '0 2px 4px rgba(0, 30, 60, 0.25)' }}>{pageData?.heroHeading || 'Book Your Consultation'}</h1>
          <p style={{ fontSize: '1.2rem', maxWidth: '800px', margin: '0 auto', color: '#FFFFFF', fontWeight: '500', lineHeight: '1.7', textShadow: '0 1px 2px rgba(0, 30, 60, 0.25)' }}>
            {pageData?.heroSubtitle || 'Experience world-class healthcare. Schedule an in-person visit or an exclusive online video consultation from the comfort of your home.'}
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <section style={{ padding: '0', backgroundColor: 'var(--secondary)' }}>
        <div style={{ width: '100%' }}>
          <div className="appointment-grid">
            
            {/* Left Side: Information & Trust */}
            <div className="appointment-info-col" style={{ backgroundColor: "var(--primary)", color: "var(--white)", position: "relative", overflow: "hidden", display: "flex", flexDirection: "column" }}>
              
              {/* Decorative Circle */}
              <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(255,255,255,0.25), transparent)' }}></div>

              <h2 style={{ color: '#061D38', fontSize: '2.2rem', marginBottom: '20px', position: 'relative', zIndex: 1, fontWeight: '800' }}>{pageData?.whyChooseHeading || 'Why Choose JB Healthcare?'}</h2>
              <p style={{ color: '#061D38', opacity: 0.95, fontSize: '1.05rem', lineHeight: '1.7', marginBottom: '40px', position: 'relative', zIndex: 1, fontWeight: '500' }}>
                {pageData?.whyChooseSubtitle || 'Our commitment to your well-being goes beyond treatments. We offer compassionate care backed by cutting-edge technology.'}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '25px', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px' }}>
                  <div style={{ backgroundColor: 'rgba(6, 29, 56, 0.15)', padding: '12px', borderRadius: '50%', color: '#061D38' }}>
                    <Shield size={24} />
                  </div>
                  <div>
                    <h4 style={{ color: '#061D38', fontSize: '1.1rem', marginBottom: '5px', fontWeight: '800' }}>100% Confidential & Secure</h4>
                    <p style={{ color: '#061D38', opacity: 0.9, fontSize: '0.9rem', margin: 0, fontWeight: '500' }}>Your medical records and details are strictly private.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px' }}>
                  <div style={{ backgroundColor: 'rgba(6, 29, 56, 0.15)', padding: '12px', borderRadius: '50%', color: '#061D38' }}>
                    <CheckCircle size={24} />
                  </div>
                  <div>
                    <h4 style={{ color: '#061D38', fontSize: '1.1rem', marginBottom: '5px', fontWeight: '800' }}>No Hidden Wait Times</h4>
                    <p style={{ color: '#061D38', opacity: 0.9, fontSize: '0.9rem', margin: 0, fontWeight: '500' }}>Book in advance and get priority consultation slots.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px' }}>
                  <div style={{ backgroundColor: 'rgba(6, 29, 56, 0.15)', padding: '12px', borderRadius: '50%', color: '#061D38' }}>
                    <Stethoscope size={24} />
                  </div>
                  <div>
                    <h4 style={{ color: '#061D38', fontSize: '1.1rem', marginBottom: '5px', fontWeight: '800' }}>Top Medical Experts</h4>
                    <p style={{ color: '#061D38', opacity: 0.9, fontSize: '0.9rem', margin: 0, fontWeight: '500' }}>Consult with the most experienced doctors in Sivakasi.</p>
                  </div>
                </div>
              </div>

              {/* Emergency Contact Box to fill the bottom space */}
              <div className="appointment-urgent-box" style={{ backgroundColor: "rgba(255,255,255,0.2)", padding: "25px", borderRadius: "16px", border: "1.5px solid rgba(6, 29, 56, 0.2)", position: "relative", zIndex: 1 }}>
                <h4 style={{ color: '#061D38', fontSize: '1.2rem', marginBottom: '16px', fontWeight: '800' }}>{pageData?.urgentHeading || 'Need Urgent Help?'}</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '12px' }}>
                  <Phone size={22} color="#061D38" />
                  <div>
                    <span style={{ color: '#061D38', fontSize: '1.1rem', fontWeight: '800', display: 'block' }}>+91 93455 10905</span>
                    <span style={{ color: '#061D38', opacity: 0.9, fontSize: '0.85rem', fontWeight: '600' }}>{pageData?.frontDeskLabel || 'Hospital Front Desk'}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '12px' }}>
                  <Phone size={22} color="#061D38" />
                  <div>
                    <span style={{ color: '#061D38', fontSize: '1.05rem', fontWeight: '800', display: 'block' }}>+91 93455 10905</span>
                    <span style={{ color: '#061D38', opacity: 0.9, fontSize: '0.85rem', fontWeight: '600' }}>{pageData?.appointmentLabel || 'Appointments & WhatsApp'}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <MessageSquare size={22} color="#061D38" />
                  <span style={{ color: '#061D38', fontSize: '0.95rem', fontWeight: '800' }}>{pageData?.emergencyAvailabilityText || '24/7 Casualty & Emergency Available'}</span>
                </div>
              </div>

            </div>

            {/* Right Side: The Premium Form */}
            <div className="appointment-form-col" style={{ backgroundColor: "var(--white)" }}>
              <h3 style={{ color: 'var(--primary)', fontSize: '1.8rem', marginBottom: '5px' }}>{pageData?.formHeaderTitle || 'Patient Details'}</h3>
              <p style={{ color: '#666', marginBottom: '40px' }}>{pageData?.formHeaderSubtitle || 'Please fill out the information below to request a consultation.'}</p>
              
              {isSubmitted ? (
                <div style={{ textAlign: 'center', padding: '45px 25px', backgroundColor: '#F0FDF4', border: '2px solid #86EFAC', borderRadius: '20px', boxShadow: '0 12px 36px rgba(34, 197, 94, 0.12)' }} data-aos="zoom-in">
                  <div style={{ width: '75px', height: '75px', borderRadius: '50%', backgroundColor: '#10B981', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto', boxShadow: '0 10px 25px rgba(16, 185, 129, 0.35)' }}>
                    <CheckCircle size={42} strokeWidth={2.5} />
                  </div>

                  <h3 style={{ color: '#065F46', fontSize: '1.85rem', fontWeight: '800', marginBottom: '8px' }}>
                    Appointment Request Submitted!
                  </h3>
                  <div style={{ color: '#047857', fontSize: '1.02rem', fontWeight: '700', marginBottom: '18px' }}>
                    உங்கள் முன்பதிவு கோரிக்கை வெற்றிகரமாகப் பெறப்பட்டது!
                  </div>

                  <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #D1FAE5', borderRadius: '14px', padding: '22px', maxWidth: '520px', margin: '0 auto 24px auto', textAlign: 'left', boxShadow: '0 4px 14px rgba(0,0,0,0.03)' }}>
                    <p style={{ color: '#1F2937', fontSize: '1.05rem', lineHeight: '1.65', margin: '0 0 16px 0' }}>
                      Thank you, <strong>{formData.name || 'valued patient'}</strong>. Your appointment request has been submitted. <strong>As soon as possible, our hospital team will connect with you</strong> to confirm your consultation schedule.
                    </p>
                    <p style={{ color: '#065F46', fontSize: '0.92rem', lineHeight: '1.5', margin: '0 0 16px 0', borderTop: '1px dashed #A7F3D0', paddingTop: '12px' }}>
                      எங்கள் மருத்துவக் குழு மிக விரைவில் உங்களைத் தொடர்பு கொண்டு உங்கள் ஆலோசனை நேரத்தை உறுதி செய்யும்.
                    </p>

                    {/* Booking Details Summary */}
                    <div style={{ backgroundColor: '#F9FAFB', borderRadius: '10px', padding: '14px 16px', fontSize: '0.88rem', color: '#4B5563', lineHeight: '1.7' }}>
                      <div><strong>👤 Patient:</strong> {formData.name}</div>
                      {formData.age !== '' && formData.age !== undefined && <div><strong>🎂 Age:</strong> {formData.age} Years</div>}
                      <div><strong>📞 Contact:</strong> {formData.phone}</div>
                      <div><strong>🏥 Department:</strong> {formData.department || 'General Consultation'}</div>
                      {formData.doctor && <div><strong>👨‍⚕️ Doctor:</strong> {formData.doctor}</div>}
                      {formData.date && <div><strong>📅 Date:</strong> {formData.date} ({formData.type})</div>}
                    </div>
                  </div>

                  <p style={{ color: '#6B7280', fontSize: '0.9rem', marginBottom: '25px' }}>
                    Need immediate assistance? Call our 24/7 helpline at <a href="tel:+919345510905" style={{ color: '#0284C7', fontWeight: '700', textDecoration: 'none' }}>+91 93455 10905</a>.
                  </p>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSubmitted(false);
                        setFormData({
                          name: '',
                          age: '',
                          phone: '',
                          department: '',
                          doctor: '',
                          type: 'In-Person',
                          date: '',
                          message: ''
                        });
                      }}
                      className="btn btn-primary"
                      style={{ padding: '12px 28px', borderRadius: '25px', fontWeight: '700', fontSize: '0.95rem' }}
                    >
                      Book Another Appointment
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '25px', marginBottom: '25px' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: '600', marginBottom: '8px', fontSize: '0.95rem' }}>
                      <User size={16} /> Full Name
                    </label>
                    <input type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="e.g. John Doe" style={{ width: '100%', padding: '16px', border: '1px solid #e1e8ed', borderRadius: '8px', fontSize: '1rem', backgroundColor: '#f9fafb', transition: 'all 0.3s' }} />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: '600', marginBottom: '8px', fontSize: '0.95rem' }}>
                      <User size={16} /> Age
                    </label>
                    <input type="number" name="age" min="0" max="120" required value={formData.age} onChange={handleChange} placeholder="e.g. 32" style={{ width: '100%', padding: '16px', border: '1px solid #e1e8ed', borderRadius: '8px', fontSize: '1rem', backgroundColor: '#f9fafb', transition: 'all 0.3s' }} />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: '600', marginBottom: '8px', fontSize: '0.95rem' }}>
                      <Phone size={16} /> Mobile Number
                    </label>
                    <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} placeholder="+91 98765 43210" style={{ width: '100%', padding: '16px', border: '1px solid #e1e8ed', borderRadius: '8px', fontSize: '1rem', backgroundColor: '#f9fafb', transition: 'all 0.3s' }} />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '30px' }}>
                  <label style={{ display: 'block', color: 'var(--primary)', fontWeight: '600', marginBottom: '12px', fontSize: '0.95rem' }}>
                    Consultation Type
                  </label>
                  <div className="consultation-type-group">
                    <label className={`consultation-type-option ${formData.type === 'In-Person' ? 'selected' : ''}`}>
                      <input type="radio" name="type" value="In-Person" checked={formData.type === 'In-Person'} onChange={handleChange} />
                      <div className="consult-option-content">
                        <span className="consult-option-title">Clinic Visit</span>
                        <span className="consult-option-sub">In-person at Hospital</span>
                      </div>
                    </label>
                    
                    <label className={`consultation-type-option ${formData.type === 'Online Consultation' ? 'selected' : ''}`}>
                      <input type="radio" name="type" value="Online Consultation" checked={formData.type === 'Online Consultation'} onChange={handleChange} />
                      <div className="consult-option-content">
                        <span className="consult-option-title">Video Call</span>
                        <span className="consult-option-sub">Exclusive 12:00-12:30 PM</span>
                      </div>
                    </label>
                  </div>
                  {formData.type === 'Online Consultation' && (
                    <div style={{ backgroundColor: '#fff3cd', borderLeft: '4px solid #ffc107', padding: '12px 16px', borderRadius: '0 8px 8px 0', marginTop: '15px' }}>
                      <p style={{ color: '#856404', fontSize: '0.9rem', margin: 0, fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Clock size={16} /> {pageData?.onlineConsultNotice || 'Note: Online video consultations are strictly allocated between 12:00 PM and 12:30 PM daily.'}
                      </p>
                    </div>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '25px', marginBottom: '25px' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: '600', marginBottom: '8px', fontSize: '0.95rem' }}>
                      <Stethoscope size={16} /> Department
                    </label>
                    <select name="department" required value={formData.department} onChange={handleChange} style={{ width: '100%', padding: '16px', border: '1px solid #e1e8ed', borderRadius: '8px', fontSize: '1rem', backgroundColor: '#f9fafb', color: 'var(--primary)' }}>
                      <option value="">Select a specialisation</option>
                      {formData.department && ![
                        'Laparoscopic & General Surgery',
                        'Surgical Oncology (Cancer Surgery)',
                        'Medical Gastroenterology & Hepatology',
                        'Plastic & Reconstructive Surgery',
                        'Paediatric Surgery (Child Specialist)',
                        'Urology & Renal Sciences',
                        'Orthopaedics & Trauma Surgery',
                        'Anaesthesiology & Critical Care',
                        '24/7 Casualty & Emergency',
                        'General Medicine',
                        'Gynaecology & Obstetrics'
                      ].includes(formData.department) && (
                        <option value={formData.department}>{formData.department}</option>
                      )}
                      <option value="Laparoscopic & General Surgery">Laparoscopic & General Surgery (Chief Surgeon)</option>
                      <option value="Surgical Oncology (Cancer Surgery)">Surgical Oncology (Cancer Surgery)</option>
                      <option value="Medical Gastroenterology & Hepatology">Medical Gastroenterology & Hepatology (குடல் & கல்லீரல்)</option>
                      <option value="Plastic & Reconstructive Surgery">Plastic & Reconstructive Surgery (ஒட்டுறுப்பு)</option>
                      <option value="Paediatric Surgery (Child Specialist)">Paediatric Surgery (குழந்தைகள் அறுவை சிகிச்சை)</option>
                      <option value="Urology & Renal Sciences">Urology & Renal Sciences (சிறுநீரகம்)</option>
                      <option value="Orthopaedics & Trauma Surgery">Orthopaedics & Trauma Surgery (எலும்பு முறிவு)</option>
                      <option value="Anaesthesiology & Critical Care">Anaesthesiology & Critical Care (மயக்கவியல்)</option>
                      <option value="24/7 Casualty & Emergency">24/7 Casualty & Emergency</option>
                      <option value="General Medicine">General Medicine</option>
                      <option value="Gynaecology & Obstetrics">Gynaecology & Obstetrics</option>
                    </select>
                  </div>
                  
                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: '600', marginBottom: '8px', fontSize: '0.95rem' }}>
                      <Calendar size={16} /> Preferred Date
                    </label>

                    <input 
                      type="date" 
                      name="date" 
                      required 
                      value={formData.date} 
                      onChange={handleChange} 
                      min={minDate}
                      max={maxDate}
                      style={{ 
                        width: '100%', 
                        padding: '16px', 
                        border: dateError ? '1.5px solid #e63946' : '1px solid #e1e8ed', 
                        borderRadius: '8px', 
                        fontSize: '1rem', 
                        backgroundColor: '#f9fafb', 
                        color: 'var(--primary)' 
                      }} 
                    />

                    {dateError && (
                      <p style={{ margin: '6px 0 0 2px', fontSize: '0.8rem', color: '#e63946', fontWeight: '700' }}>
                        ⚠️ {dateError}
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '25px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: '600', marginBottom: '8px', fontSize: '0.95rem' }}>
                    <User size={16} /> Preferred Doctor (Optional)
                  </label>
                  <input 
                    type="text" 
                    name="doctor" 
                    list="doctors-list"
                    value={formData.doctor} 
                    onChange={handleChange} 
                    placeholder="Type or select a doctor (e.g. Dr. B. Saileshkumar, Dr. A.C. Arun)..." 
                    style={{ width: '100%', padding: '16px', border: '1px solid #e1e8ed', borderRadius: '8px', fontSize: '1rem', backgroundColor: '#f9fafb', transition: 'all 0.3s' }} 
                  />
                  <datalist id="doctors-list">
                    <option value="Dr. B. Saileshkumar (Chief Laparoscopic & General Surgeon)">Chief Surgeon</option>
                    <option value="Dr. A.C. Arun (M.D., D.M. - Gastroenterologist & Hepatologist)">குடல் மற்றும் கல்லீரல் சிறப்பு நிபுணர்</option>
                    <option value="Dr. Gurumoorthi (M.S., M.Ch. - Surgical Oncologist)">புற்று நோய் அறுவை சிகிச்சை நிபுணர்</option>
                    <option value="Dr. Manikandan (M.S., M.Ch. - Surgical Oncologist)">புற்று நோய் அறுவை சிகிச்சை நிபுணர்</option>
                    <option value="Dr. R. Arunkumar (M.S., M.Ch. - Plastic & Reconstructive Surgeon)">ஒட்டுறுப்பு அறுவை சிகிச்சை நிபுணர்</option>
                    <option value="Dr. J. Arunkumar (M.S., M.Ch. - Paediatric Surgeon)">குழந்தைகள் அறுவை சிகிச்சை நிபுணர்</option>
                    <option value="Dr. G. Sankar (M.S., M.Ch. - Urologist & Renal Surgeon)">சிறுநீரக அறுவை சிகிச்சை நிபுணர்</option>
                    <option value="Dr. Deepan Ramkumar (M.S. Ortho - Orthopaedic Surgeon)">எலும்பு முறிவு அறுவை சிகிச்சை நிபுணர்</option>
                    <option value="Dr. Sivaram (MBBS, DNB - Consultant Physician)">பொது மற்றும் நீரிழிவு மருத்துவர்</option>
                    <option value="Dr. Sangeetha (MBBS, DGO - Gynaecologist)">மகளிர் மற்றும் மகப்பேறு சிறப்பு நிபுணர்</option>
                    <option value="Dr. P. Karthikeyan (MBBS, MD - Consultant Anaesthesiologist)">மயக்கவியல் மற்றும் தீவிர சிகிச்சை நிபுணர்</option>
                    <option value="Dr. S. Sri Kishore Ganesh (M.D. - Anaesthesiologist)">மயக்கவியல் நிபுணர்</option>
                    <option value="Dr. M. Jeganatha Prabhu (D.A. - Anaesthesiologist)">மயக்கவியல் நிபுணர்</option>
                  </datalist>
                </div>

                <div className="form-group" style={{ marginBottom: '35px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: '600', marginBottom: '8px', fontSize: '0.95rem' }}>
                    <MessageSquare size={16} /> Additional Notes (Optional)
                  </label>
                  <textarea name="message" value={formData.message} onChange={handleChange} rows="3" placeholder="Describe your symptoms or reason for the visit..." style={{ width: '100%', padding: '16px', border: '1px solid #e1e8ed', borderRadius: '8px', fontSize: '1rem', backgroundColor: '#f9fafb', resize: 'vertical' }}></textarea>
                </div>

                {/* Terms Agreement Checkbox */}
                <div style={{ 
                  marginBottom: '25px', 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: '12px', 
                  padding: '14px 18px', 
                  backgroundColor: agreed ? 'rgba(0, 180, 216, 0.08)' : '#f8f9fa', 
                  borderRadius: '10px', 
                  border: agreed ? '1.5px solid var(--primary)' : '1px solid #e1e8ed', 
                  transition: 'all 0.3s ease' 
                }}>
                  <input 
                    type="checkbox" 
                    id="appointment-agree"
                    name="agree" 
                    checked={agreed} 
                    onChange={(e) => setAgreed(e.target.checked)} 
                    style={{ width: '20px', height: '20px', marginTop: '2px', cursor: 'pointer', accentColor: 'var(--primary)' }} 
                  />
                  <label htmlFor="appointment-agree" style={{ color: '#333', fontSize: '0.95rem', cursor: 'pointer', userSelect: 'none', lineHeight: '1.5', fontWeight: '500' }}>
                    I confirm that I am providing my personal and medical details with my full consent for this consultation.
                  </label>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                  <button 
                    type="submit" 
                    disabled={!agreed}
                    className="btn btn-magnetic" 
                    style={{ 
                      padding: '16px 40px', 
                      fontSize: '1.1rem', 
                      fontWeight: 'bold', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      gap: '10px', 
                      borderRadius: '8px',
                      backgroundColor: agreed ? 'var(--primary)' : '#cbd5e1',
                      color: agreed ? '#FFFFFF' : '#64748b',
                      cursor: agreed ? 'pointer' : 'not-allowed',
                      border: 'none',
                      boxShadow: agreed ? '0 6px 20px rgba(0, 180, 216, 0.35)' : 'none',
                      transition: 'all 0.3s ease',
                      opacity: agreed ? 1 : 0.7
                    }}
                  >
                    {isSubmitting ? 'Submitting Your Request...' : 'Submit Appointment Request'}
                  </button>
                </div>

              </form>
              )}
            </div>

          </div>
        </div>
      </section>

      <style>{`
        input:focus, select:focus, textarea:focus {
          outline: none;
          border-color: var(--accent) !important;
          background-color: var(--white) !important;
          box-shadow: 0 0 0 3px rgba(0, 180, 216, 0.2);
        }
      `}</style>
      
    </div>
  );
};

export default Appointment;
