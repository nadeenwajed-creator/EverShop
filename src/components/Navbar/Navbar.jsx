import { Link } from 'react-router';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined';

export default function Navbar() {
    return (
        <AppBar
            position="sticky"
            sx={{
                bgcolor: 'background.paper',
                color: 'text.primary',
                boxShadow: 'none',
                borderBottom: '1px solid #D9D2C5'
            }}
        >
            <Toolbar sx={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>

                <Typography variant="h6" color="primary" fontWeight={700}>
                    PhysioFit
                </Typography>

                <Box sx={{ display: 'flex', gap: 2 }}>
                   <Button component={Link} to="/"> Home </Button>
                   <Button component={Link} to="/shop"> Shop </Button>
                    <Button>Categories</Button>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton color="primary" aria-label="Shopping cart">
                        <ShoppingBagOutlinedIcon />
                    </IconButton>

                    <IconButton color="primary" aria-label="My account">
                        <PersonOutlineIcon />
                    </IconButton>

                    <Button    component={Link} to="/login" variant="outlined">
                        Sign In
                    </Button>
                </Box>

            </Toolbar>
        </AppBar>
    );
}