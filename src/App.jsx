import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Button from '@mui/material/Button';

function App() {
    return (
            <>
            <Navbar />

            <Box sx={{ minHeight: '70vh', p: 4 }}>
                <Typography variant="h3">
                    Welcome to PhysioFit
                </Typography>
            </Box>

            <Footer />
        </>
    );
}

export default App;