// import { createContext, useContext, useState } from 'react';
// import PropTypes from 'prop-types';

// const UserContext = createContext();

// export const UserProvider = ({ children }) => {
//     const [user, setUser] = useState(null);

//     const logout = () => {
//         setUser(null);
//         localStorage.removeItem('user'); // ลบข้อมูลผู้ใช้จาก localStorage
//     };

//     return (
//         <UserContext.Provider value={{ user, setUser, logout }}>
//             {children}
//         </UserContext.Provider>
//     );
// };

// UserProvider.propTypes = {
//     children: PropTypes.node.isRequired, // ตรวจสอบว่า props.children เป็น node
// };

// export const useUser = () => useContext(UserContext);
