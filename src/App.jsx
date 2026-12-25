
import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Card,
  CardMedia,
  CardContent,
  Button,
  TextField,
  BottomNavigation,
  BottomNavigationAction,
  CircularProgress,
  Alert,
  IconButton,
  Chip,
} from "@mui/material";
import {
  Home,
  Favorite,
  ShoppingBasket,
  ArrowBack,
} from "@mui/icons-material";

const API = "https://dummyjson.com/products/category/groceries?limit=30";

function HomePage({ favorites, toggleFavorite }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(API)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load products.");
        return response.json();
      })
      .then((data) => setProducts(data.products || []))
      .catch(() => setError("Unable to load products. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = products.filter((product) =>
    product.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Container sx={{ py: 3, pb: 12 }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Fresh groceries 🥑
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Discover everyday grocery products.
      </Typography>

      <TextField
        fullWidth
        label="Search products"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        error={search.length === 1}
        helperText={search.length === 1 ? "Enter at least 2 characters." : ""}
        sx={{ mb: 3 }}
      />

      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && !error && filtered.length === 0 && (
        <Alert severity="info">No products found.</Alert>
      )}

      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 2 }}>
        {filtered.map((product) => (
          <Card key={product.id} sx={{ borderRadius: 3 }}>
            <CardMedia
              component="img"
              image={product.thumbnail}
              alt={product.title}
              sx={{ height: 125, objectFit: "contain", p: 1 }}
            />
            <CardContent>
              <Typography fontWeight="bold" noWrap>
                {product.title}
              </Typography>
              <Typography color="success.main" fontWeight="bold">
                ${product.price.toFixed(2)}
              </Typography>
              <Button
                component={Link}
                to={`/product/${product.id}`}
                size="small"
                fullWidth
                sx={{ mt: 1 }}
                variant="contained"
              >
                Details
              </Button>
              <IconButton
                onClick={() => toggleFavorite(product.id)}
                color={favorites.includes(product.id) ? "error" : "default"}
              >
                <Favorite />
              </IconButton>
            </CardContent>
          </Card>
        ))}
      </Box>
      <Typography variant="caption" color="text.secondary">
        Demo products and prices from DummyJSON, not official store inventory.
      </Typography>
    </Container>
  );
}

function ProductPage({ favorites, toggleFavorite }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`https://dummyjson.com/products/${id}`)
      .then((response) => response.json())
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <CircularProgress sx={{ m: 4 }} />;
  if (!product) return <Alert severity="error">Product not found.</Alert>;

  return (
    <Container sx={{ py: 3, pb: 12 }}>
      <Button component={Link} to="/" startIcon={<ArrowBack />}>
        Back to products
      </Button>
      <Card sx={{ mt: 2, borderRadius: 3 }}>
        <CardMedia
          component="img"
          image={product.thumbnail}
          alt={product.title}
          sx={{ height: 240, objectFit: "contain", p: 2 }}
        />
        <CardContent>
          <Typography variant="h5" fontWeight="bold">
            {product.title}
          </Typography>
          <Typography color="success.main" variant="h6">
            ${product.price?.toFixed(2)}
          </Typography>
          <Typography sx={{ my: 2 }}>{product.description}</Typography>
          <Chip label={`Rating: ${product.rating || "N/A"}`} />
          <Button
            fullWidth
            sx={{ mt: 3 }}
            variant="contained"
            onClick={() => toggleFavorite(product.id)}
          >
            {favorites.includes(product.id)
              ? "Remove from favourites"
              : "Add to favourites"}
          </Button>
        </CardContent>
      </Card>
    </Container>
  );
}

function FavoritesPage({ favorites, toggleFavorite }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (favorites.length === 0) {
      setProducts([]);
      return;
    }

    Promise.all(
      favorites.map((id) =>
        fetch(`https://dummyjson.com/products/${id}`).then((res) => res.json())
      )
    ).then(setProducts).catch(() => setProducts([]));
  }, [favorites]);

  return (
    <Container sx={{ py: 3, pb: 12 }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        My favourites ❤️
      </Typography>
      {products.length === 0 ? (
        <Alert severity="info">You have no favourite products yet.</Alert>
      ) : (
        products.map((product) => (
          <Card key={product.id} sx={{ mb: 2, display: "flex" }}>
            <CardMedia
              component="img"
              image={product.thumbnail}
              sx={{ width: 100, objectFit: "contain" }}
              alt={product.title}
            />
            <CardContent sx={{ flex: 1 }}>
              <Typography fontWeight="bold">{product.title}</Typography>
              <Typography color="success.main">${product.price}</Typography>
              <Button size="small" onClick={() => toggleFavorite(product.id)}>
                Remove
              </Button>
            </CardContent>
          </Card>
        ))
      )}
    </Container>
  );
}

function AppContent() {
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("favorites")) || [];
    } catch {
      return [];
    }
  });

  const location = useLocation();
  const navigate = useNavigate();

  function toggleFavorite(id) {
    setFavorites((old) => {
      const updated = old.includes(id)
        ? old.filter((item) => item !== id)
        : [...old, id];
      localStorage.setItem("favorites", JSON.stringify(updated));
      return updated;
    });
  }

  const currentTab = location.pathname.startsWith("/favourites") ? 1 : 0;

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <ShoppingBasket sx={{ mr: 1 }} />
          <Typography variant="h6" fontWeight="bold">
            Super Marché
          </Typography>
        </Toolbar>
      </AppBar>

      <Routes>
        <Route
          path="/"
          element={<HomePage favorites={favorites} toggleFavorite={toggleFavorite} />}
        />
        <Route
          path="/product/:id"
          element={<ProductPage favorites={favorites} toggleFavorite={toggleFavorite} />}
        />
        <Route
          path="/favourites"
          element={<FavoritesPage favorites={favorites} toggleFavorite={toggleFavorite} />}
        />
      </Routes>

      <BottomNavigation
        showLabels
        value={currentTab}
        onChange={(_, value) => navigate(value === 0 ? "/" : "/favourites")}
        sx={{ position: "fixed", bottom: 0, left: 0, right: 0 }}
      >
        <BottomNavigationAction label="Home" icon={<Home />} />
        <BottomNavigationAction label="Favourites" icon={<Favorite />} />
      </BottomNavigation>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
