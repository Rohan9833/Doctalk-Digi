import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Mail, UserPlus, ShieldCheck, ArrowRight } from "lucide-react";

const blank = { name:"", email:"", mobile:"", specialty:"", qualification:"", registrationNo:"", clinic:"", city:"", state:"", address:"", campaignId:"" };

export default function SendConsent() {
  const location = useLocation();
  const navigate = useNavigate();
  const [doctors,setDoctors] = useState([]);
  const [campaigns,setCampaigns] = useState([]);
  const [doctorId,setDoctorId] = useState(location.state?.selectedDoctorId || "");
  const [form,setForm] = useState(blank);
  const [loading,setLoading] = useState(false);
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const token = localStorage.getItem("mrToken");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    Promise.all([
      axios.get("/api/mr/doctors",{headers}),
      axios.get("/api/mr/campaigns",{headers})
    ]).then(([d,c]) => {
      setDoctors(d.data.data || []);
      setCampaigns(c.data.data || []);
    }).catch(e => setError(e.response?.data?.error || "Could not load MR data"));
  }, []);

  useEffect(() => {
    if (!doctorId) { setForm(blank); return; }
    axios.get(`/api/mr/doctors/${doctorId}`,{headers}).then(({data}) => {
      const d=data.data;
      setForm({name:d.name||"",email:d.email||"",mobile:d.mobile||"",specialty:d.specialty||"",qualification:d.qualification||"",registrationNo:d.registrationNo||"",clinic:d.clinic||"",city:d.city||"",state:d.state||"",address:d.address||"",campaignId:Array.isArray(d.campaign)?d.campaign[0]?._id||"":d.campaign?._id||""});
    }).catch(e => setError(e.response?.data?.error || "Could not load doctor"));
  }, [doctorId]);

  const change = e => setForm(p => ({...p,[e.target.name]:e.target.value}));
  const saveDoctor = async () => {
    const payload={...form}; delete payload.name;
    if (doctorId) return axios.put(`/api/mr/doctors/${doctorId}`,payload,{headers});
    const {data}=await axios.post("/api/mr/doctors",form,{headers});
    setDoctorId(data.data._id);
    setDoctors(p=>[data.data,...p]);
    return {data};
  };
  const submit = async e => {
    e.preventDefault(); setLoading(true); setError(""); setMessage("");
    try {
      if (!form.name.trim() || !form.email.trim()) throw new Error("Doctor name and email are required.");
      let id=doctorId;
      if (id) await saveDoctor();
      else { const result=await saveDoctor(); id=result.data.data._id; }
      await axios.post(`/api/mr/doctors/${id}/send-consent`,{}, {headers});
      setMessage(`Consent invitation sent to ${form.email}`);
      const {data}=await axios.get("/api/mr/doctors",{headers});
      setDoctors(data.data||[]);
    } catch(e) { setError(e.response?.data?.error || e.message || "Unable to send consent invitation"); }
    finally { setLoading(false); }
  };
  return <div className="max-w-5xl mx-auto space-y-6">
    <div><p className="text-sm font-semibold text-blue-600">DOCTOR ONBOARDING</p><h1 className="text-2xl font-bold text-slate-900 mt-1">Request doctor consent</h1><p className="text-slate-500 mt-1">Add a doctor or select an existing record, verify the contact details, and send the consent invitation.</p></div>
    <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
      <form onSubmit={submit} className="bg-white border border-slate-200 rounded-2xl p-5 md:p-7 space-y-5">
        <div><label className="block text-sm font-semibold text-slate-700 mb-2">Existing doctor (optional)</label><select value={doctorId} onChange={e=>setDoctorId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5"><option value="">Add a new doctor</option>{doctors.map(d=><option key={d._id} value={d._id}>{d.name} · {d.email||"No email"}</option>)}</select></div>
        <div className="border-t pt-5"><h2 className="font-semibold text-slate-900">Doctor information</h2><p className="text-sm text-slate-500 mt-1">Required fields are marked with an asterisk.</p></div>
        <div className="grid md:grid-cols-2 gap-4">
          {[[ "name","Doctor name *"],["email","Email address *"],["mobile","Mobile number"],["specialty","Specialty"],["qualification","Qualification"],["registrationNo","Registration number"],["clinic","Clinic / Hospital"],["city","City"],["state","State"]].map(([name,label])=><label key={name} className="text-sm text-slate-600">{label}<input name={name} value={form[name]} onChange={change} required={["name","email"].includes(name)} type={name==="email"?"email":"text"} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"/></label>)}
          <label className="text-sm text-slate-600">Campaign (optional)<select name="campaignId" value={form.campaignId} onChange={change} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2.5"><option value="">No campaign selected</option>{campaigns.map(c=><option value={c._id} key={c._id}>{c.name}</option>)}</select></label>
          <label className="text-sm text-slate-600 md:col-span-2">Address<textarea name="address" value={form.address} onChange={change} rows={3} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2.5"/></label>
        </div>
        {error&&<div role="alert" className="rounded-lg bg-red-50 text-red-700 p-3 text-sm">{error}</div>}
        {message&&<div role="status" className="rounded-lg bg-green-50 text-green-700 p-3 text-sm">{message}</div>}
        <div className="flex flex-wrap gap-3 justify-end border-t pt-5"><button type="button" onClick={()=>navigate("/mr/doctors")} className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700">Cancel</button><button disabled={loading} className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-2"><Mail size={17}/>{loading?"Sending...":"Save & send consent"}</button></div>
      </form>
      <aside className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"><div className="w-11 h-11 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center"><ShieldCheck/></div><h2 className="font-semibold text-slate-900">What happens next?</h2><ol className="space-y-3 text-sm text-slate-600"><li className="flex gap-2"><span className="font-bold text-blue-600">1.</span> Doctor receives a unique consent link by email.</li><li className="flex gap-2"><span className="font-bold text-blue-600">2.</span> Doctor reviews the terms and submits their decision.</li><li className="flex gap-2"><span className="font-bold text-blue-600">3.</span> Consent status updates in your portal.</li></ol><p className="text-xs text-slate-500 border-t pt-3">This portal records consent only. It does not create or generate AI videos.</p><button onClick={()=>navigate("/mr/doctors")} className="text-blue-600 text-sm font-semibold inline-flex items-center gap-1">View my doctors <ArrowRight size={15}/></button></aside>
    </div>
  </div>;
}
