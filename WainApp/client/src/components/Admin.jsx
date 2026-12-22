import { useState } from "react";
import { Button } from "reactstrap";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaChevronRight } from "react-icons/fa";
import { logoutUser } from "../features/userSlice";
import { experiences, hosts } from "../data/wainData";

// admin page. The lists below are sample data kept on this page only.
const Admin = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [open, setOpen] = useState("");
  const [pendingExp, setPendingExp] = useState(["Camel Farm Visit", "Date Farm Tour"]);
  const [pendingHosts, setPendingHosts] = useState(["Khalid Al Rawahi", "Mariam Al Busaidi"]);
  const [admins, setAdmins] = useState(["admin@wain.com"]);
  const [users, setUsers] = useState(["Sara Al-Hamdi"]);
  const [newAdmin, setNewAdmin] = useState("");
  const [newUser, setNewUser] = useState("");
  const [listType, setListType] = useState("User");

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/", { replace: true });
  };

  const toggle = (name) => setOpen(open === name ? "" : name);

  const rows = [
    { key: "exp", label: "Approve experience" },
    { key: "admin", label: "Add new admin" },
    { key: "host", label: "Approve host" },
    { key: "user", label: "Store user" },
    { key: "list", label: "View List" },
  ];

  const lists = {
    User: users,
    Host: hosts.map((h) => h.name),
    Experience: experiences.map((e) => e.title),
  };

  const pendingList = (items, setItems) =>
    items.length === 0 ? (
      <p className="wain-sub m-0">Nothing waiting.</p>
    ) : (
      items.map((name) => (
        <div key={name} className="wain-row mb-2">
          <span>{name}</span>
          <button type="button" className="wain-link-btn" onClick={() => setItems(items.filter((n) => n !== name))}>
            Approve
          </button>
        </div>
      ))
    );

  const addForm = (value, setValue, items, setItems, placeholder) => (
    <>
      <div className="wain-chat-input">
        <input placeholder={placeholder} value={value} onChange={(e) => setValue(e.target.value)} />
        <button
          type="button"
          onClick={() => {
            if (value.trim()) {
              setItems([...items, value.trim()]);
              setValue("");
            }
          }}
        >
          +
        </button>
      </div>
      {items.map((n) => (
        <div key={n} className="wain-list-row"><span>{n}</span></div>
      ))}
    </>
  );

  return (
    <div>
      <h4 className="wain-title">Admin</h4>

      {rows.map((r) => (
        <div key={r.key}>
          <button type="button" className="wain-menu-item wain-admin-row" onClick={() => toggle(r.key)}>
            <span>{r.label}</span>
            <FaChevronRight className={open === r.key ? "wain-rot" : ""} />
          </button>

          {open === r.key && (
            <div className="wain-panel">
              {r.key === "exp" && pendingList(pendingExp, setPendingExp)}
              {r.key === "host" && pendingList(pendingHosts, setPendingHosts)}
              {r.key === "admin" && addForm(newAdmin, setNewAdmin, admins, setAdmins, "Admin email")}
              {r.key === "user" && addForm(newUser, setNewUser, users, setUsers, "User name")}
              {r.key === "list" && (
                <>
                  <div className="wain-radios">
                    {["User", "Host", "Experience"].map((t) => (
                      <label key={t} className="wain-radio">
                        <input type="radio" name="listType" checked={listType === t} onChange={() => setListType(t)} /> {t}
                      </label>
                    ))}
                  </div>
                  {lists[listType].map((n) => (
                    <div key={n} className="wain-list-row"><span>{n}</span></div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      ))}

      <Button className="wain-button" onClick={handleLogout}>Log-Out</Button>
    </div>
  );
};

export default Admin;
