import React, { useEffect, useState } from "react";
import { LuPlus } from "react-icons/lu";
import { CARD_BG } from "../../utils/data";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { API_PATHS } from "../../utils/apiPaths";
import axiosInstance from "../../utils/axiosinstance";
import SummaryCard from "../../components/Cards/SummaryCard";
import moment from "moment";
import Modal from "../../components/Modal";
import CreateSessionForm from "./CreateSessionForm";
import DeleteAlertContent from "../../components/DeleteAlertContent";

const Dashboard = () => {
  const navigate = useNavigate();

  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [modalView, setModalView] = useState("choice");
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    open: false,
    data: null,
  });

  // Fetch all sessions
  const fetchAllSessions = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(API_PATHS.SESSION.GET_ALL);
      setSessions(Array.isArray(res.data.sessions) ? res.data.sessions : []);
    } catch (err) {
      console.error("Error fetching sessions:", err);
      setSessions([]);
    } finally {
      setLoading(false);
    }
  };

  // Delete session
  const deleteSession = async (session) => {
    try {
      await axiosInstance.delete(API_PATHS.SESSION.DELETE(session._id));
      toast.success("Session deleted successfully");
      fetchAllSessions();
      setOpenDeleteAlert({ open: false, data: null });
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete session");
    }
  };

  useEffect(() => {
    fetchAllSessions();
  }, []);

  return (
    <DashboardLayout>
      <div className="container mx-auto pt-4 pb-4">
        {/* SESSION CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-4 md:px-0">
          {loading ? (
            <p className="col-span-3 text-center text-gray-500">
              Loading sessions...
            </p>
          ) : sessions.length > 0 ? (
            sessions.map((s, i) => (
              <SummaryCard
                key={s._id}
                colors={CARD_BG[i % CARD_BG.length]}
                role={s.role}
                topicsToFocus={
                  Array.isArray(s.topicsToFocus)
                    ? s.topicsToFocus.join(", ")
                    : s.topicsToFocus
                }
                experience={s.experience}
                questions={s.questions?.length || 0}
                description={s.description}
                lastUpdated={moment(s.updatedAt).format("DD MMM YYYY")}
                onSelect={() => navigate(`/interview-prep/${s._id}`)}
                onDelete={() => setOpenDeleteAlert({ open: true, data: s })}
              />
            ))
          ) : (
            <p className="col-span-3 text-center text-gray-600">
              No sessions found. Click “Add New” to create one.
            </p>
          )}
        </div>

        {/* FLOATING ADD BUTTON */}
        <button
          onClick={() => {
            setModalView("choice");
            setOpenCreateModal(true);
          }}
          className="fixed bottom-16 right-10 flex items-center gap-3 bg-gradient-to-r from-[#FF9324] to-[#e99a4b] text-white px-6 py-3 rounded-full shadow-lg hover:shadow-2xl"
        >
          <LuPlus className="text-xl" />
          Add New
        </button>

        {/* MAIN MODAL */}
        <Modal
          isOpen={openCreateModal}
          onClose={() => setOpenCreateModal(false)}
          hideHeader
        >
          {/* CHOICE */}
          {modalView === "choice" && (
            <div className="p-6 space-y-4">
              <h3 className="text-lg font-semibold">Create or Practice</h3>

              <button
                className="w-full border py-2 rounded hover:bg-gray-50"
                onClick={() => setModalView("mock-select")}
              >
                Mock Interview
              </button>

              <button
                className="w-full bg-gradient-to-r from-[#FF9324] to-[#e99a4b] text-white py-2 rounded"
                onClick={() => setModalView("create")}
              >
                Create Session
              </button>
            </div>
          )}

          {/* CREATE SESSION */}
          {modalView === "create" && (
            <CreateSessionForm
              onSessionCreated={() => {
                fetchAllSessions();
                setOpenCreateModal(false);
                setModalView("choice");
              }}
            />
          )}

          {/* MOCK INTERVIEW SELECT */}
          {modalView === "mock-select" && (
            <div className="p-6 space-y-3">
              <h3 className="text-lg font-semibold">Select Session</h3>

              {sessions.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No sessions available for mock interview.
                </p>
              ) : (
                sessions.map((s) => (
                  <div
                    key={s._id}
                    className="border p-3 flex justify-between items-center rounded"
                  >
                    <div>
                      <p className="font-medium">{s.role}</p>
                      <p className="text-xs text-gray-500">
                        {Array.isArray(s.topicsToFocus)
                          ? s.topicsToFocus.join(", ")
                          : s.topicsToFocus}
                      </p>
                    </div>
                    <button
                      className="border px-3 py-1 rounded hover:bg-gray-50"
                      onClick={() => {
                        setOpenCreateModal(false);
                        navigate(`/mock-interview/${s._id}`);
                      }}
                    >
                      Start
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </Modal>

        {/* DELETE CONFIRM MODAL */}
        <Modal
          isOpen={openDeleteAlert.open}
          onClose={() => setOpenDeleteAlert({ open: false, data: null })}
          title="Delete Session"
        >
          <DeleteAlertContent
            content="Are you sure you want to delete this session?"
            onDelete={() => deleteSession(openDeleteAlert.data)}
          />
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
