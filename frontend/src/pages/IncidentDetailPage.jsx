import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import LoadingSpinner from "../components/LoadingSpinner";
import { Phone, Mail, MapPin, Calendar, Info, User2Icon } from "lucide-react";

const IncidentDetailPage = () => {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIncident = async () => {
      setLoading(true);
      try {
        const response = await fetch(`http://localhost:5001/incidents/${id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch incident details");
        }
        const data = await response.json();
        setIncident(data);
      } catch (error) {
        console.error("Failed to fetch incident details:", error);
        alert(
          "Failed to fetch incident details due to an error: " + error.message
        );
      } finally {
        setLoading(false);
      }
    };

    fetchIncident();
  }, [id]);

  const getStatusStyle = (status) => ({
    color:
      status === "Completed"
        ? "green"
        : status === "Ongoing"
        ? "orange"
        : "red",
    fontWeight: "bold",
  });

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!incident) {
    return <p>No incident found.</p>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.5 }}
      className="max-w-3xl w-full mx-auto mt-10 p-8 bg-gray-900 bg-opacity-80 backdrop-filter backdrop-blur-lg rounded-xl shadow-2xl border border-gray-800"
    >
      <div className="p-6 max-w-2xl w-full bg-white rounded-lg shadow-xl">
        <h1 className="text-3xl font-bold mb-2">{incident.incidentTitle}</h1>
        <p className="mb-4">
          <Info size={18} className="inline mr-2" />
          {incident.description}
        </p>
        <p className="text-lg">
          <Calendar size={18} className="inline mr-2" />
          Reported on: {incident.date}
        </p>
        <p style={getStatusStyle(incident.status)}>
          <Mail size={18} className="inline mr-2" />
          Status: {incident.status}
        </p>
        <div className="pt-4">
          <h2 className="text-xl font-bold mb-3">Your Details</h2>
          <p>
            <User2Icon size={18} className="inline mr-2" />
            Name: {incident.customerName}
          </p>
          <p>
            <MapPin size={18} className="inline mr-2" />
            Address: {incident.address}
          </p>
          <p>
            <Phone size={18} className="inline mr-2" />
            Contact Number: {incident.contactNumber}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default IncidentDetailPage;
