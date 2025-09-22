import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Upload,
  Clock,
  Users,
  AlertTriangle,
  Plus,
  FileText,
  X,
  UserPlus,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle,
  Loader2,
  Trash2,
} from "lucide-react";
import StatCard from "../Shared/StatCard";
import { mockScans } from "../../services/mockData";
import { User } from "../../types/index";

type UserItem = {
  _id?: string;
  uid?: string;
  username: string;
  role?: string;
  [k: string]: any;
};

type PatientForm = {
  patientId: string;
  name: string; // display/full name
  password: string; // optional account password
  age: string;
  dob: string;
  gender: string;
  address: string;
  bloodGroup: string;
};

type AiResult = {
  disease?: string;
  confidence?: number; // 0..1
  severity?: string;
  recommendations?: string[];
};

export default function ReceptionDashboard() {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  const [newScan, setNewScan] = useState({
    patientName: "",
    type: "MRI" as const,
    patientId: "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [userQuery, setUserQuery] = useState("");
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);

  // UI states
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  // Additional fields
  const [organ, setOrgan] = useState("");
  const [condition, setCondition] = useState("");
  const [severityIndex, setSeverityIndex] = useState("");

  // New patient form states
  const [patientForm, setPatientForm] = useState<PatientForm>({
    patientId: "",
    name: "",
    password: "",
    age: "",
    dob: "",
    gender: "",
    address: "",
    bloodGroup: "",
  });
  const [patientSubmitting, setPatientSubmitting] = useState(false);
  const [patientError, setPatientError] = useState<string | null>(null);
  const [patientSuccess, setPatientSuccess] = useState<string | null>(null);
  const [totalPatients, setTotalPatients] = useState<number | null>(null);
  const [uploadsCount, setUploadsCount] = useState<number | null>(null);
  const pendingScans = mockScans.filter((scan) => scan.status === "pending");
  const urgentScans = mockScans.filter(
    (scan) => scan.urgency === "high" || scan.urgency === "critical"
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dropRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const patientInputRef = useRef<HTMLInputElement | null>(null);

  // Fetch total number of patients
  useEffect(() => {
    const fetchTotalPatients = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/api/num-patient");
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        const data = await res.json();
        setTotalPatients(data.totalUsers);
      } catch (err: any) {
        console.error("Failed to fetch total patients:", err);
      }
    };

    fetchTotalPatients();
  }, []);

  useEffect(() => {
    const fetchUploadsCount = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/api/num-pinata");
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        const data = await res.json();
        setUploadsCount(data.count);
      } catch (err: any) {
        console.error("Failed to fetch uploads count:", err);
      }
    };

    fetchUploadsCount();
  }, []);
  // Fetch patients when upload modal opens (only role === 'patient')
  useEffect(() => {
    if (!showUploadModal) return;
    let mounted = true;

    const fetchPatients = async () => {
      setUsersLoading(true);
      setUsersError(null);
      try {
        const res = await fetch("http://localhost:5000/api/api/userslist");
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        const data = await res.json();
        const patients = Array.isArray(data)
          ? data.filter((u: any) => u.role === "patient")
          : [];
        if (mounted) setUsers(patients);
      } catch (err: any) {
        if (mounted) setUsersError(err.message || "Failed to fetch users");
      } finally {
        if (mounted) setUsersLoading(false);
      }
    };

    fetchPatients();
    return () => {
      mounted = false;
    };
  }, [showUploadModal]);

  // Drag & drop handlers
  useEffect(() => {
    const el = dropRef.current;
    if (!el) return;

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      el.classList.add("ring-2", "ring-sky-400", "ring-offset-2");
    };
    const handleDragLeave = () => {
      el.classList.remove("ring-2", "ring-sky-400", "ring-offset-2");
    };
    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      el.classList.remove("ring-2", "ring-sky-400", "ring-offset-2");
      if (!e.dataTransfer) return;
      const droppedFiles = Array.from(e.dataTransfer.files);
      setFiles((prev) => [...prev, ...droppedFiles]);
    };

    el.addEventListener("dragover", handleDragOver);
    el.addEventListener("dragleave", handleDragLeave);
    el.addEventListener("drop", handleDrop);
    return () => {
      el.removeEventListener("dragover", handleDragOver);
      el.removeEventListener("dragleave", handleDragLeave);
      el.removeEventListener("drop", handleDrop);
    };
  }, [dropRef.current]);

  // Close dropdown when clicked outside
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        patientInputRef.current &&
        !patientInputRef.current.contains(target)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const filteredUsers = users.filter((u) =>
    u.username.toLowerCase().includes(userQuery.trim().toLowerCase())
  );

  const selectUser = (user: UserItem) => {
    setNewScan((prev) => ({
      ...prev,
      patientName: user.username,
      patientId: user._id ?? user.uid ?? "",
    }));
    setUserQuery(user.username);
    setDropdownOpen(false);
  };

  const removeFileAt = (index: number) =>
    setFiles((prev) => prev.filter((_, i) => i !== index));

  const onOpenUpload = () => {
    setShowUploadModal(true);
    setNewScan({ patientName: "", type: "MRI", patientId: "" });
    setFiles([]);
    setUserQuery("");
    setOrgan("");
    setCondition("");
    setSeverityIndex("");
    setUploadProgress(null);
    setUploadError(null);
    setUploadSuccess(null);
  };

  const onOpenPatientModal = () => {
    setShowPatientModal(true);
    setPatientForm({
      patientId: "",
      name: "",
      password: "",
      age: "",
      dob: "",
      gender: "",
      address: "",
      bloodGroup: "",
    });
    setPatientError(null);
    setPatientSuccess(null);
  };

  // Upload to /api/hospital/add-scan with FormData (files streamed by browser)
  const handleUpload = async () => {
    setUploadError(null);
    setUploadSuccess(null);

    if (!newScan.patientId) {
      setUploadError("Please select a patient.");
      return;
    }
    if (files.length === 0) {
      setUploadError("Please attach at least one file.");
      return;
    }
    if (!organ || !condition || !severityIndex) {
      setUploadError("Please fill Organ, Condition, and Severity Index.");
      return;
    }

    const fd = new FormData();
    // fd.append("patientName", newScan.patientName);
    fd.append("patientId", newScan.patientId);
    fd.append("type", newScan.type);
    fd.append("organ", organ);
    fd.append("condition", condition);
    fd.append("severityIndex", severityIndex);
    files.forEach((f) => fd.append("files", f, f.name));

    setUploading(true);
    setUploadProgress(0);

    try {
      // Use XHR to track upload progress
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "http://localhost:5000/api/hospital/add-scan");

        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable) {
            const percent = Math.round((evt.loaded / evt.total) * 100);
            setUploadProgress(percent);
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else reject(new Error(`Upload failed with status ${xhr.status}`));
        };

        xhr.onerror = () => reject(new Error("Network error during upload"));
        xhr.send(fd);
      });

      setUploadSuccess("Upload completed successfully.");
      // reset
      setFiles([]);
      setNewScan({ patientName: "", type: "MRI", patientId: "" });
      setUserQuery("");
      setOrgan("");
      setCondition("");
      setSeverityIndex("");
      setTimeout(() => setShowUploadModal(false), 700);
    } catch (err: any) {
      setUploadError(err?.message || "Upload failed");
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  // Create patient POST to backend
  const handleCreatePatient = async () => {
    setPatientError(null);
    setPatientSuccess(null);

    const { patientId, name, password, age, dob, gender, address, bloodGroup } =
      patientForm;
    if (!patientId || !name || !age || !dob || !gender) {
      setPatientError(
        "Please fill required fields: Patient ID, Name, Age, DOB, Gender."
      );
      return;
    }

    setPatientSubmitting(true);
    try {
      const payload = {
        patientId,
        name,
        age: Number(age),
        dob,
        gender,
        address,
        bloodGroup,
        // include password if present — backend may ignore it or use it to create a login
        ...(password ? { password } : {}),
      };

      const res = await fetch(
        "http://localhost:5000/api/hospital/create-patient",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(
          err?.error || err?.message || `Server responded ${res.status}`
        );
      }

      const data = await res.json();
      setPatientSuccess(data?.message || "Patient created successfully");
      // Optionally re-fetch user list here so the new patient appears in the upload modal
      setTimeout(() => setShowPatientModal(false), 900);
    } catch (err: any) {
      setPatientError(err?.message || "Failed to create patient");
    } finally {
      setPatientSubmitting(false);
    }
  };

  /* -----------------------
     AI Analysis Modal
     ----------------------- */
  function AiAnalysisModal({
    open,
    onClose,
  }: {
    open: boolean;
    onClose: () => void;
  }) {
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<AiResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [dragOver, setDragOver] = useState(false);
    const fileRef = useRef<HTMLInputElement | null>(null);

    const classifyImage = async (imageFile: File): Promise<AiResult> => {
      const formData = new FormData();
      formData.append("image", imageFile);

      try {
        const response = await fetch("http://localhost:8000/predict", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }

        const data = await response.json();

        return {
          disease: data.predicted_class || "Unknown",
          confidence:
            typeof data.confidence === "number" ? data.confidence : 0,
          severity: getSeverityFromDisease(data.predicted_class),
          recommendations: getRecommendationsFromDisease(data.predicted_class),
        };
      } catch (err: any) {
        console.error("API Error:", err);
        throw new Error(
          "Failed to classify image. Please ensure the API server is running."
        );
      }
    };

    const getSeverityFromDisease = (disease?: string) => {
      if (!disease) return "Unknown";
      const diseaseLower = disease.toLowerCase();
      if (diseaseLower.includes("notumor")) {
        return "Normal";
      } else if (
        diseaseLower.includes("glioma") ||
        diseaseLower.includes("meningioma") ||
        diseaseLower.includes("pituitary")
      ) {
        return "High Risk";
      }
      return "Unknown";
    };

    const getRecommendationsFromDisease = (disease?: string) => {
      if (!disease)
        return ["Consult a healthcare professional for proper diagnosis"];
      const diseaseLower = disease.toLowerCase();
      if (diseaseLower.includes("notumor")) {
        return ["Maintain current health practices", "Regular check-ups recommended"];
      } else if (
        diseaseLower.includes("glioma") ||
        diseaseLower.includes("meningioma") ||
        diseaseLower.includes("pituitary")
      ) {
        return [
          "Consult a specialist immediately",
          "Schedule further diagnostic tests",
          "Follow medical advice for treatment",
        ];
      }
      return ["Consult a healthcare professional for proper diagnosis"];
    };

    const handleImageUpload = useCallback(
      async (file: File) => {
        if (!file.type.startsWith("image/")) {
          setError("Please upload a valid image file (JPG, PNG, JPEG)");
          return;
        }

        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
          setError("Image size must be less than 10MB");
          return;
        }

        setError(null);
        setResult(null);
        setSelectedFile(file);

        // Create image preview
        const reader = new FileReader();
        reader.onload = (e) => {
          setSelectedImage(e.target?.result as string | null);
        };
        reader.readAsDataURL(file);

        // Start classification
        setIsLoading(true);
        try {
          const classificationResult = await classifyImage(file);
          setResult(classificationResult);
        } catch (err: any) {
          setError(err.message || "An unexpected error occurred.");
        } finally {
          setIsLoading(false);
        }
      },
      []
    );

    const handleDrop = useCallback(
      (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const files = Array.from(e.dataTransfer.files || []);
        if (files.length > 0) {
          handleImageUpload(files[0]);
        }
      },
      [handleImageUpload]
    );

    const handleDragOver = useCallback((e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
    }, []);

    const handleFileSelect = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
          handleImageUpload(files[0]);
        }
      },
      [handleImageUpload]
    );

    const clearImage = () => {
      setSelectedImage(null);
      setSelectedFile(null);
      setResult(null);
      setError(null);
      if (fileRef.current) (fileRef.current as HTMLInputElement).value = "";
    };

    const getSeverityColor = (severity?: string) => {
      switch (severity?.toLowerCase()) {
        case "normal":
          return "text-green-600 bg-green-100";
        case "high risk":
          return "text-red-600 bg-red-100";
        default:
          return "text-gray-600 bg-gray-100";
      }
    };

    const formatDiseaseName = (disease?: string) => {
      if (!disease) return "Unknown";
      if (disease === "notumor") return "No Tumor Detected";
      if (disease === "Low Confidence") return "Inconclusive Results";
      return disease.charAt(0).toUpperCase() + disease.slice(1);
    };

    if (!open) return null;

    return (
      <div className="fixed inset-0 z-60 bg-black/50 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-auto max-h-[90vh]">
          <div className="flex items-center justify-between p-4 border-b">
            <div>
              <h3 className="text-lg font-semibold text-sky-800">AI Image Analysis</h3>
              <p className="text-sm text-sky-600">Upload a medical image for model inference</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={clearImage}
                className="px-3 py-2 rounded-md border border-gray-200 text-sm hover:bg-gray-50"
              >
                Clear
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-100"
                aria-label="Close AI modal"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Upload side */}
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-medium text-sky-800">Upload Image</h4>
                <p className="text-xs text-sky-600">JPG, PNG, JPEG — Max 10MB</p>
              </div>

              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="ai-file-upload"
                />

                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => fileRef.current?.click()}
                  className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                    dragOver ? "border-sky-400 bg-sky-50" : "border-sky-200 hover:border-sky-400"
                  }`}
                >
                  <div className="flex justify-center mb-3">
                    <Upload className={`w-8 h-8 ${dragOver ? "text-sky-600" : "text-sky-400"}`} />
                  </div>
                  <div>
                    <p className="font-medium text-sky-700">
                      {dragOver ? "Drop image here" : "Drag & drop or click to upload"}
                    </p>
                    <p className="text-xs text-sky-500">JPG, PNG, JPEG (Max 10MB)</p>
                  </div>
                </div>
              </div>

              {selectedImage && (
                <div className="bg-white rounded-lg shadow-sm p-3 border border-sky-100">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="font-medium text-sky-800">Image Preview</h5>
                    <button onClick={clearImage} className="p-1 rounded hover:bg-gray-50">
                      <Trash2 className="w-4 h-4 text-sky-500" />
                    </button>
                  </div>

                  <div className="relative rounded overflow-hidden bg-sky-50 p-2">
                    <img src={selectedImage} alt="preview" className="w-full h-48 object-contain" />
                    {isLoading && (
                      <div className="absolute inset-0 bg-sky-900/70 flex items-center justify-center">
                        <div className="bg-white rounded-md p-3 flex items-center gap-2">
                          <Loader2 className="w-5 h-5 text-sky-600 animate-spin" />
                          <span className="text-sky-800 text-sm font-medium">Analyzing...</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {!selectedImage && !error && (
                <div className="bg-white rounded-lg shadow-sm border border-sky-100 p-6 text-center">
                  <div className="w-14 h-14 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <ImageIcon className="w-6 h-6 text-sky-400" />
                  </div>
                  <h5 className="font-medium text-sky-800 mb-1">Upload an Image</h5>
                  <p className="text-xs text-sky-600">Select a medical image to begin analysis</p>
                </div>
              )}
            </div>

            {/* Result side */}
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-medium text-sky-800">Analysis Results</h4>
                <p className="text-xs text-sky-600">Results will appear here after image analysis</p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-red-700 text-sm">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {result && (
                <div className="bg-white rounded-lg shadow-sm border border-sky-100 overflow-hidden">
                  <div className="bg-sky-700 p-4 text-white">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-6 h-6" />
                      <h3 className="font-semibold">Analysis Complete</h3>
                    </div>
                  </div>

                  <div className="p-5 space-y-5">
                    <div className="text-center">
                      <h4 className="text-2xl font-bold text-sky-900 mb-2">{formatDiseaseName(result.disease)}</h4>
                      <div className="flex items-center justify-center space-x-3">
                        <div className="text-xl font-semibold text-sky-600">
                          {typeof result.confidence === "number"
                            ? `${(result.confidence * 100).toFixed(1)}% Confidence`
                            : "-"}
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSeverityColor(result.severity)}`}>
                          {result.severity}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-sky-700">
                        <span>Confidence Level</span>
                        <span>{typeof result.confidence === "number" ? `${(result.confidence * 100).toFixed(1)}%` : "-"}</span>
                      </div>
                      <div className="w-full bg-sky-100 rounded-full h-2.5">
                        <div
                          className="bg-gradient-to-r from-sky-400 to-sky-600 h-2.5 rounded-full transition-all duration-700 ease-out"
                          style={{ width: `${(result.confidence ?? 0) * 100}%` }}
                        />
                      </div>
                    </div>

                    {result.recommendations && result.recommendations.length > 0 && (
                      <div className="bg-sky-50 rounded-md p-4">
                        <h5 className="font-semibold text-sky-800 mb-2">Recommendations</h5>
                        <ul className="space-y-1">
                          {result.recommendations.map((rec, index) => (
                            <li key={index} className="flex items-start space-x-2 text-sky-700 text-sm">
                              <div className="w-1.5 h-1.5 bg-sky-400 rounded-full mt-1.5 flex-shrink-0" />
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="bg-sky-50 border border-sky-200 rounded-md p-3">
                      <p className="text-xs text-sky-700">
                        <strong>Note:</strong> This analysis is for informational purposes only. Always consult healthcare professionals for proper diagnosis and treatment.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {!result && !error && (
                <div className="bg-white rounded-lg shadow-sm border border-sky-100 p-6 text-center">
                  <div className="text-sm text-sky-600">No result yet — upload an image to begin.</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Reception Dashboard</h1>
            <p className="mt-1 text-sm text-gray-600">Manage scan uploads and patient triage.</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-500">
              <Upload className="w-5 h-5 text-gray-400" />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenPatientModal}
                className="inline-flex items-center space-x-2 px-3 py-2 bg-white text-sky-600 border border-sky-600 rounded-lg hover:bg-sky-50 transition-shadow shadow-sm"
              >
                <UserPlus className="w-4 h-4" />
                <span className="text-sm">Add Patient</span>
              </button>

              <button
                onClick={() => setShowAiModal(true)}
                title="AI Analysis"
                className="inline-flex items-center space-x-2 px-3 py-2 bg-white text-sky-700 border border-sky-200 rounded-lg hover:bg-sky-50 transition-shadow shadow-sm"
              >
                <ImageIcon className="w-4 h-4" />
                <span className="text-sm">AI Analysis</span>
              </button>

              <button
                onClick={onOpenUpload}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-shadow shadow-md"
              >
                <Plus className="w-5 h-5" />
                <span>Upload New Scan</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Pending Scans" value={pendingScans.length} icon={Clock} color="yellow" />
          <StatCard title="Today's Uploads" value={uploadsCount ?? "-"} icon={Upload} color="green" />
          <StatCard title="Urgent Cases" value={urgentScans.length} icon={AlertTriangle} color="red" />
          <StatCard title="Total Patients" value={totalPatients ?? "-"} icon={Users} color="blue" />
        </div>

        {/* rest of your UI unchanged... */}
        {/* Triage & Status */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Triage Queue</h2>
            <div className="space-y-4">
              {mockScans.slice().sort((a, b) => b.cvfScore - a.cvfScore).map((scan) => (
                <div key={scan.id} className="p-4 border rounded-xl hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-800">{scan.patientName}</h3>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      scan.urgency === "critical" ? "bg-red-100 text-red-800" :
                      scan.urgency === "high" ? "bg-orange-100 text-orange-800" :
                      scan.urgency === "medium" ? "bg-yellow-100 text-yellow-800" :
                      "bg-green-100 text-green-800"
                    }`}>{scan.urgency.toUpperCase()}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                    <div><span className="font-medium text-gray-500">Type:</span> {scan.type}</div>
                    <div><span className="font-medium text-gray-500">CVF Score:</span> {scan.cvfScore}</div>
                    <div><span className="font-medium text-gray-500">Date:</span> {scan.date}</div>
                  </div>
                  {scan.doctorName && <div className="mt-3 text-sm text-sky-600 font-medium">Assigned to: {scan.doctorName}</div>}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Patient Status Board</h2>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
              {mockScans.map((scan) => (
                <div key={scan.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-800">{scan.patientName}</h3>
                    <p className="text-sm text-gray-500">{scan.type} • {scan.date}</p>
                  </div>
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    scan.status === "completed" ? "bg-green-100 text-green-800" :
                    scan.status === "reviewing" ? "bg-yellow-100 text-yellow-800" :
                    "bg-red-100 text-red-800"
                  }`}>{scan.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Upload Modal (unchanged) */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Upload New Scan</h3>
                  <p className="mt-1 text-sm text-gray-500">Attach DICOM files and select the patient.</p>
                </div>
                <button onClick={() => setShowUploadModal(false)} className="p-2 rounded-full hover:bg-gray-100" aria-label="Close">
                  <X className="w-6 h-6 text-gray-600"/>
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4">
                {/* Patient search */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Patient</label>
                  <div className="relative">
                    <input
                      ref={patientInputRef}
                      type="text"
                      value={userQuery}
                      onChange={(e) => {
                        setUserQuery(e.target.value);
                        setNewScan((prev) => ({ ...prev, patientName: e.target.value }));
                        if (!dropdownOpen) setDropdownOpen(true);
                      }}
                      onFocus={() => setDropdownOpen(true)}
                      placeholder="Click to search patients..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                      autoComplete="off"
                    />
                    {dropdownOpen && (
                      <div ref={dropdownRef} className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-sm max-h-40 overflow-auto z-10">
                        {usersLoading && <div className="p-3 text-sm text-gray-500">Loading patients...</div>}
                        {usersError && <div className="p-3 text-sm text-red-600">{usersError}</div>}
                        {!usersLoading && !usersError && filteredUsers.length === 0 && <div className="p-3 text-sm text-gray-500">No patients found.</div>}
                        {!usersLoading && !usersError && filteredUsers.map((u) => (
                          <button key={u._id ?? u.uid ?? u.username} onClick={(ev) => { ev.preventDefault(); selectUser(u); }} className="w-full text-left px-3 py-2 hover:bg-gray-50 transition flex items-center gap-2">
                            <div className="text-sm font-medium text-gray-800">{u.username}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Scan Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Scan Type</label>
                  <select value={newScan.type} onChange={(e) => setNewScan((prev) => ({ ...prev, type: e.target.value as any }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition">
                    <option>MRI</option>
                    <option>CT</option>
                    <option>X-Ray</option>
                    <option>Ultrasound</option>
                  </select>
                </div>

                {/* Organ / Disease / Severity */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Organ</label>
                    <input type="text" value={organ} onChange={(e) => setOrgan(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"/>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                    <input type="text" value={condition} onChange={(e) => setCondition(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"/>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Severity Index</label>
                    <input type="text" value={severityIndex} onChange={(e) => setSeverityIndex(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"/>
                  </div>
                </div>

                {/* File Drop */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Attach Files</label>
                  <div ref={dropRef} onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed p-6 rounded-lg text-center hover:border-sky-500 cursor-pointer relative">
                    <input ref={fileInputRef} type="file" accept=".dcm,application/dicom,*/*" multiple className="hidden" onChange={(e) => {
                      const selected = e.target.files ? Array.from(e.target.files) : [];
                      setFiles((prev) => [...prev, ...selected]);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }} />
                    <FileText className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                    <div className="text-sm font-semibold text-gray-700">Drop DICOM files here</div>
                    <div className="text-xs text-gray-500 mt-1">or click to browse</div>
                  </div>

                  {/* selected files list */}
                  <div className="mt-3 space-y-2 max-h-40 overflow-auto">
                    {files.length === 0 ? (
                      <div className="text-sm text-gray-500">No files attached.</div>
                    ) : files.map((f, i) => (
                      <div key={`${f.name}-${i}`} className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg">
                        <div className="text-sm text-gray-700 truncate">{f.name}</div>
                        <div className="flex items-center gap-2">
                          <div className="text-xs text-gray-400">{Math.round(f.size / 1024)} KB</div>
                          <button onClick={() => removeFileAt(i)} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4 text-gray-500" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* upload status & actions */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mt-2">
                  <div className="w-full sm:w-1/2">
                    {uploadError && <div className="text-sm text-red-600">{uploadError}</div>}
                    {uploadSuccess && <div className="text-sm text-green-600">{uploadSuccess}</div>}
                    {uploading && uploadProgress !== null && (
                      <div className="mt-2">
                        <div className="text-xs text-gray-500 mb-1">Uploading: {uploadProgress}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div style={{ width: `${uploadProgress}%` }} className="h-2 rounded-full bg-sky-600" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end items-center gap-3 w-full sm:w-auto">
                    <button onClick={() => setShowUploadModal(false)} disabled={uploading} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50">Cancel</button>
                    <button onClick={handleUpload} disabled={uploading || !newScan.patientId || files.length === 0 || !organ || !condition || !severityIndex} className={`px-4 py-2 rounded-lg text-white shadow-sm transition ${uploading || !newScan.patientId || files.length === 0 || !organ || !condition || !severityIndex ? "bg-gray-300 cursor-not-allowed" : "bg-sky-600 hover:bg-sky-700"}`}>{uploading ? "Uploading..." : "Upload Scan"}</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Patient Modal */}
        {showPatientModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Add New Patient</h3>
                  <p className="mt-1 text-sm text-gray-500">Create a new patient record in the blockchain-backed stream.</p>
                </div>
                <button onClick={() => setShowPatientModal(false)} className="p-2 rounded-full hover:bg-gray-100" aria-label="Close">
                  <X className="w-6 h-6 text-gray-600" />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Patient ID</label>
                    <input type="text" value={patientForm.patientId} onChange={(e) => setPatientForm((prev) => ({ ...prev, patientId: e.target.value }))} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input type="text" value={patientForm.name} onChange={(e) => setPatientForm((prev) => ({ ...prev, name: e.target.value }))} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password (optional)</label>
                    <input type="password" value={patientForm.password} onChange={(e) => setPatientForm((prev) => ({ ...prev, password: e.target.value }))} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                    <input type="number" value={patientForm.age} onChange={(e) => setPatientForm((prev) => ({ ...prev, age: e.target.value }))} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                    <input type="date" value={patientForm.dob} onChange={(e) => setPatientForm((prev) => ({ ...prev, dob: e.target.value }))} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                  <select value={patientForm.gender} onChange={(e) => setPatientForm((prev) => ({ ...prev, gender: e.target.value }))} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition">
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <input type="text" value={patientForm.address} onChange={(e) => setPatientForm((prev) => ({ ...prev, address: e.target.value }))} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
                  <input type="text" value={patientForm.bloodGroup} onChange={(e) => setPatientForm((prev) => ({ ...prev, bloodGroup: e.target.value }))} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition" />
                </div>

                <div className="flex items-center justify-between gap-4 mt-2">
                  <div className="flex-1">
                    {patientError && <div className="text-sm text-red-600">{patientError}</div>}
                    {patientSuccess && <div className="text-sm text-green-600">{patientSuccess}</div>}
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setShowPatientModal(false)} disabled={patientSubmitting} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50">Cancel</button>
                    <button onClick={handleCreatePatient} disabled={patientSubmitting} className={`px-4 py-2 rounded-lg text-white shadow-sm transition ${patientSubmitting ? "bg-gray-300 cursor-not-allowed" : "bg-sky-600 hover:bg-sky-700"}`}>{patientSubmitting ? "Creating..." : "Create Patient"}</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI Modal */}
        {showAiModal && <AiAnalysisModal open={showAiModal} onClose={() => setShowAiModal(false)} />}
      </div>
    </div>
  );
}
