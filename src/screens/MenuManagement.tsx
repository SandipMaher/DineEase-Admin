import React, { useState, useCallback, useEffect } from "react";
import { colors } from "../common/Colors";
import { FiTrash2 } from "react-icons/fi";
import API, { URL_PATH } from "../common/API";
import { toast, ToastContainer } from "react-toastify";
import { BASE_URL, FILE_BASE_URL } from "../common/API";
import { MenuSkeleton } from "../ui/components/Skeleton";
import { Button } from "../ui/components/Button";
import axios from "axios";
import { supabase } from "../common/supabase";
import { FiEdit2 } from "react-icons/fi";

type Category = {
  _id: string;
  name: string;
  isActive: boolean;
};

type Dish = {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  video: string;
  categoryId: string | { _id: string; name: string };
  isAvailable: boolean;
  isVeg: boolean;
};

type DishForm = {
  name: string;
  description: string;
  price: number | "";
  categoryId: string;
  image: File | null;
  video: File | null;
  isVeg: boolean | null;
};

const defaultImage = "/foodimage.jpg";

const MenuManagement: React.FC = () => {
  /* -------------------- STATES -------------------- */
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteDish, setDeleteDish] = useState<Dish | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [previewVideo, setPreviewVideo] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploadingModel, setIsUploadingModel] = useState(false);
  const [uploadFinished, setUploadFinished] = useState(false);

  const [dishes, setDishes] = useState<Dish[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const [editingDishId, setEditingDishId] = useState<string | null>(null);

  const [selectedType, setSelectedType] = useState<"veg" | "nonveg" | null>(
    null,
  );
  const [selectedStatus, setSelectedStatus] = useState<
    "available" | "unavailable" | null
  >(null);

  const [currentPage, setCurrentPage] = useState(1);
  // const itemsPerPage = 10;
  /* -------------------- FILTER LOGIC -------------------- */

  const getCategoryId = (categoryId: any) => {
    if (!categoryId) return "";
    return typeof categoryId === "object" ? categoryId._id : categoryId;
  };

  // const filteredDishes = React.useMemo(() => {
  //   return dishes.filter((dish) => {
  //     const matchesCategory = selectedCategory
  //       ? getCategoryId(dish.categoryId) === selectedCategory
  //       : true;

  //     const matchesSearch = dish.name
  //       .toLowerCase()
  //       .includes(search.toLowerCase());

  //     const matchesType =
  //       selectedType === "veg"
  //         ? dish.isVeg === true
  //         : selectedType === "nonveg"
  //           ? dish.isVeg === false
  //           : true;

  //     const matchesStatus =
  //       selectedStatus === "available"
  //         ? dish.isAvailable === true
  //         : selectedStatus === "unavailable"
  //           ? dish.isAvailable === false
  //           : true;

  //     return matchesCategory && matchesSearch && matchesType && matchesStatus;
  //   });
  // }, [dishes, selectedCategory, search, selectedType, selectedStatus]);

  // const totalPages = Math.ceil(filteredDishes.length / itemsPerPage);

  // const paginatedDishes = filteredDishes.slice(
  //   (currentPage - 1) * itemsPerPage,
  //   currentPage * itemsPerPage,
  // );

  // useEffect(() => {
  //   setCurrentPage(1);
  // }, [selectedCategory, selectedType, selectedStatus, search]);

  /* -------------------- ACTIONS -------------------- */

  // const toggleAvailability = (id: number) => {
  //   setDishes((prev) =>
  //     prev.map((dish) =>
  //       dish.id === id ? { ...dish, available: !dish.available } : dish,
  //     ),
  //   );
  // };

  // const uploadGLB = async (file: File) => {
  //   const fileName = `${Date.now()}-${file.name}`;

  //   // const { data, error } = await supabase.storage
  //   //   .from("models")
  //   //   .upload(fileName, file);

  //     const { data, error } = await supabase.storage
  //   .from("models")
  //   .upload(fileName, file, {
  //     cacheControl: "3600",
  //     upsert: true,
  //   });

  //   if (error) {
  //     throw error;
  //   }

  //   const { data: publicUrl } = supabase.storage
  //     .from("models")
  //     .getPublicUrl(fileName);

  //   return publicUrl.publicUrl;
  // };

  // const uploadGLB = async (file: File) => {
  //   const fileName = `${Date.now()}-${file.name}`;

  //   setIsUploadingModel(true);
  //   setUploadProgress(0);

  //   await new Promise((resolve) => setTimeout(resolve, 50));

  //   // simulate progress while uploading
  //   let progress = 0;
  //   const interval = setInterval(() => {
  //     progress += 2;
  //     if (progress < 95) {
  //       setUploadProgress(progress);
  //     }
  //   }, 120);

  //   const { data, error } = await supabase.storage
  //     .from("models")
  //     .upload(fileName, file, {
  //       cacheControl: "3600",
  //       upsert: true,
  //     });

  //   clearInterval(interval);

  //   if (error) {
  //     setIsUploadingModel(false);
  //     throw error;
  //   }

  //   setUploadProgress(100);
  //   setIsUploadingModel(false);

  //   const { data: publicUrl } = supabase.storage
  //     .from("models")
  //     .getPublicUrl(fileName);

  //   return publicUrl.publicUrl;
  // };

  const uploadImageToSupabase = async (file: File) => {
    const fileName = `${Date.now()}-${file.name}`;

    const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
    const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

    const uploadUrl = `${SUPABASE_URL}/storage/v1/object/images/${fileName}`;

    try {
      await axios.put(uploadUrl, file, {
        headers: {
          "Content-Type": file.type,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          apikey: SUPABASE_ANON_KEY,
          "x-upsert": "true",
        },
      });

      return `${SUPABASE_URL}/storage/v1/object/public/images/${fileName}`;
    } catch (err) {
      console.error("Image upload failed:", err);
      throw err;
    }
  };

  const uploadGLB = async (file: File) => {
    const fileName = `${Date.now()}-${file.name}`;

    setIsUploadingModel(true);
    setUploadProgress(0);

    const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
    const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

    const uploadUrl = `${SUPABASE_URL}/storage/v1/object/models/${fileName}`;

    try {
      await axios.put(uploadUrl, file, {
        headers: {
          "Content-Type": "model/gltf-binary",
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          "x-upsert": "true",
        },

        onUploadProgress: (progressEvent) => {
          if (!progressEvent.total) return;

          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total,
          );

          setUploadProgress(percent);
        },
      });

      const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/models/${fileName}`;

      return publicUrl;
    } catch (error) {
      console.error("Upload failed:", error);
      throw error;
    } finally {
      setIsUploadingModel(false);
    }
  };
  const handleDeleteDish = async () => {
    if (!deleteDish) return;

    try {
      await API("DELETE", URL_PATH.DeleteDish(deleteDish._id));

      setDishes((prev) => prev.filter((d) => d._id !== deleteDish._id));

      toast.success("Dish deleted successfully");
    } catch {
      toast.error("Failed to delete dish");
    } finally {
      setDeleteDish(null);
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newDish, setNewDish] = useState<DishForm>({
    name: "",
    description: "",
    price: "",
    categoryId: "",
    image: null,
    video: null,
    isVeg: true,
  });

  const handleSaveDish = async () => {
    if (isSubmitting || isUploadingModel) return;

    if (
      !newDish.name ||
      !newDish.price ||
      !newDish.categoryId ||
      newDish.isVeg == null
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingDishId) {
        // 🔁 UPDATE
        const formData = new FormData();

        formData.append("name", newDish.name);
        formData.append("description", newDish.description);
        formData.append("price", newDish.price.toString());
        formData.append("categoryId", newDish.categoryId);
        formData.append("isVeg", String(newDish.isVeg));

        let imageUrl = "";

        if (newDish.image) {
          try {
            imageUrl = await uploadImageToSupabase(newDish.image);
          } catch {
            toast.error("Image upload failed");
            setIsSubmitting(false);
            return;
          }
        }

        if (imageUrl) {
          formData.append("image", imageUrl);
        }

        let videoUrl = "";

        if (newDish.video) {
          try {
            videoUrl = await uploadGLB(newDish.video);
          } catch {
            toast.error("3D model upload failed");
            setIsSubmitting(false);
            return;
          }
        }

        if (videoUrl) {
          formData.append("video", videoUrl);
        }

        const res = await API(
          "PUT",
          URL_PATH.UpdateDish(editingDishId),
          formData,
        );

        setDishes((prev) =>
          prev.map((d) => (d._id === editingDishId ? res.data : d)),
        );

        toast.success("Dish updated successfully");
      } else {
        // ➕ CREATE
        const formData = new FormData();

        formData.append("name", newDish.name);
        formData.append("description", newDish.description);
        formData.append("price", newDish.price.toString());
        formData.append("categoryId", newDish.categoryId);
        formData.append("isVeg", String(newDish.isVeg));

        let imageUrl = "";

        if (newDish.image) {
          try {
            imageUrl = await uploadImageToSupabase(newDish.image);
          } catch {
            toast.error("Image upload failed");
            setIsSubmitting(false);
            return;
          }
        }

        if (imageUrl) {
          formData.append("image", imageUrl);
        }

        let videoUrl = "";

        if (newDish.video) {
          try {
            videoUrl = await uploadGLB(newDish.video);
          } catch {
            toast.error("3D model upload failed");
            setIsSubmitting(false);
            return;
          }
        }

        if (videoUrl) {
          formData.append("video", videoUrl);
        }

        const res = await API("POST", URL_PATH.Dishes, formData);

        setDishes((prev) => [res.data, ...prev]);

        toast.success("Dish created successfully");
      }

      setIsModalOpen(false);
      setEditingDishId(null);
      setNewDish({
        name: "",
        description: "",
        price: "",
        categoryId: "",
        image: null,
        video: null,
        isVeg: true,
      });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Operation failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (file: File) => {
    setNewDish((prev) => ({
      ...prev,
      image: file,
    }));
  };

  const handleVideoUpload = (file: File) => {
    setUploadProgress(0);
    setIsUploadingModel(false);
    setNewDish((prev) => ({
      ...prev,
      video: file,
    }));
  };

  // Add Category:
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      setCategoryError("Category name is required");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await API("POST", URL_PATH.Categories, {
        name: newCategoryName,
      });

      setCategories((prev) => [res.data, ...prev]);

      toast.success("Category created successfully");

      setNewCategoryName("");
      setCategoryError("");
      setIsCategoryModalOpen(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to create category");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!deleteId) return;

    try {
      await API("DELETE", URL_PATH.DeleteCategory(deleteId));

      // Remove category
      setCategories((prev) => prev.filter((cat) => cat._id !== deleteId));

      // 🔥 Remove related dishes from UI immediately
      setDishes((prev) =>
        prev.filter((dish) => getCategoryId(dish.categoryId) !== deleteId),
      );

      toast.success("Category and related dishes deleted");
      setSelectedCategory(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete category");
    } finally {
      setDeleteId(null);
    }
  };

  const toggleAvailability = async (id: string) => {
    try {
      const res = await API("PATCH", URL_PATH.ToggleDish(id));

      console.log("Toggle response:", res); // optional for debugging

      // 🔥 IMPORTANT: your API() already returns response.data
      if (!res || !res.data) {
        toast.error("Invalid response from server");
        return;
      }

      const updatedAvailability = res.data.isAvailable;

      setDishes((prev) =>
        prev.map((dish) =>
          dish._id === id
            ? { ...dish, isAvailable: updatedAvailability }
            : dish,
        ),
      );

      // toast.success("Availability updated");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update");
    }
  };
  ///////////////////////////////////////////////////////////////////////////

  // GET api to fetch Categories
  const fetchCategories = React.useCallback(async () => {
    try {
      setIsLoading(true);

      const res = await API("GET", URL_PATH.GetCategories);

      setCategories(res?.data || []);
    } catch (err: any) {
      toast.error(err?.message || "Failed to fetch categories");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchDishes = useCallback(async () => {
    try {
      const query = new URLSearchParams({
        page: String(currentPage),
        limit: "10",
        search: debouncedSearch || "",
        category: selectedCategory || "",
        type: selectedType || "",
        status: selectedStatus || "",
      }).toString();

      const res = await API("GET", `${URL_PATH.GetDishes}?${query}`);

      setDishes(res.data);
      setTotalPages(res.totalPages);
      setTotalCount(res.total);
    } catch {
      toast.error("Failed to fetch dishes");
    }
  }, [
    currentPage,
    debouncedSearch,
    selectedCategory,
    selectedType,
    selectedStatus,
  ]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchDishes();
  }, [fetchDishes]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategory, selectedType, selectedStatus]);

  useEffect(() => {
    if (!newDish.image) return;

    const objectUrl = URL.createObjectURL(newDish.image);
    setPreviewImage(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [newDish.image]);

  useEffect(() => {
    if (!newDish.video) return;

    const objectUrl = URL.createObjectURL(newDish.video);
    setPreviewVideo(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [newDish.video]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  useEffect(() => {
    if (isModalOpen) {
      setUploadProgress(0);
      setIsUploadingModel(false);
      setUploadFinished(false);
    }
  }, [isModalOpen]);

  if (isLoading) return <MenuSkeleton />;

  /* -------------------- UI -------------------- */

  return (
    <>
      <ToastContainer position="top-center" autoClose={3000} />
      <div
        className="w-full space-y-5 pb-8"
        style={{ backgroundColor: colors.background }}
      >
        {/* HEADER */}
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
          {/* LEFT SIDE */}
          <div>
            <h1
              className="text-2xl font-bold"
              style={{ color: colors.textPrimary }}
            >
              Menu Management
            </h1>
            <p style={{ color: colors.textSecondary }}>
              Manage dishes, categories & availability
            </p>
          </div>

          {/* RIGHT SIDE BUTTONS */}
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Button
              variant="secondary"
              onClick={() => setIsCategoryModalOpen(true)}
              className="w-full sm:w-auto px-5 py-2 rounded-3xl"
              style={{
                backgroundColor: colors.white,
                color: colors.primary,
                border: `1px solid ${colors.primary}`,
              }}
            >
              + Add Category
            </Button>

            <Button
              variant="primary"
              onClick={() => {
                setEditingDishId(null);
                setNewDish({
                  name: "",
                  description: "",
                  price: "",
                  categoryId: "",
                  image: null,
                  video: null,
                  isVeg: true,
                });
                setIsModalOpen(true);
              }}
              className="w-full sm:w-auto px-5 py-2 rounded-3xl"
            >
              + Add New Dish
            </Button>
          </div>
        </div>

        {/* SEARCH + FILTER */}
        {/* SEARCH */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search dishes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 rounded-3xl border w-full sm:w-80"
            style={{ borderColor: colors.neutral[500] }}
          />
        </div>

        {/* CATEGORY FILTERS */}

        {/* CATEGORY DROPDOWN */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center">
            {/* CATEGORY */}
            <select
              value={selectedCategory || ""}
              onChange={(e) => setSelectedCategory(e.target.value || null)}
              className="px-4 py-2 rounded-3xl border"
              style={{
                backgroundColor: colors.white,
                color: colors.textPrimary,
                borderColor: colors.neutral[500],
              }}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {/* TYPE */}
            <select
              value={selectedType || ""}
              onChange={(e) =>
                setSelectedType(
                  e.target.value === "" ? null : (e.target.value as any),
                )
              }
              className="px-4 py-2 rounded-3xl border"
              style={{
                backgroundColor: colors.white,
                color: colors.textPrimary,
                borderColor: colors.neutral[500],
              }}
            >
              <option value="">All Types</option>
              <option value="veg">Veg</option>
              <option value="nonveg">Non-Veg</option>
            </select>

            {/* STATUS */}
            <select
              value={selectedStatus || ""}
              onChange={(e) =>
                setSelectedStatus(
                  e.target.value === "" ? null : (e.target.value as any),
                )
              }
              className="px-4 py-2 rounded-3xl border"
              style={{
                backgroundColor: colors.white,
                color: colors.textPrimary,
                borderColor: colors.neutral[500],
              }}
            >
              <option value="">All Status</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>

            <div className="relative group inline-block">
              {/* CLEAR ALL */}
              <Button
                variant="danger"
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedType(null);
                  setSelectedStatus(null);
                  setSearch("");
                }}
                className="px-4 py-2 border rounded-3xl focus:outline-none focus:ring-0 focus:border-neutral-600"
                style={{
                  backgroundColor: colors.white,
                  color: colors.danger,
                  borderColor: colors.neutral[600],
                }}
              >
                Clear
              </Button>

              {/* Tooltip */}
              <span
                className="absolute bottom-12 left-1/2 -translate-x-1/2 text-xs px-3 py-2 rounded-3xl opacity-0 group-hover:opacity-100 transition whitespace-nowrap"
                style={{
                  backgroundColor: colors.textLabel,
                  color: colors.white,
                }}
              >
                Clear Filters
              </span>
            </div>
          </div>
          <div
            className="text-[20px] font-semibold px-4 py-2 border rounded-3xl whitespace-nowrap ml-auto mr-[140px]"
            style={{
              backgroundColor: colors.cardSoft,
              borderColor: colors.neutral[600],
              color: colors.textPrimary,
            }}
          >
            Total Items: {totalCount}
          </div>
        </div>

        {selectedCategory && (
          <div className="flex justify-end mb-6">
            <Button
              variant="danger"
              onClick={() => setDeleteId(selectedCategory)}
              className="px-4 py-1 rounded-3xl text-sm"
              style={{
                backgroundColor: colors.white,
                color: colors.danger,
                border: `1px solid ${colors.danger}`,
              }}
            >
              Delete Category
            </Button>
          </div>
        )}

        {/* DISH LIST TABLE */}
        <div
          className="overflow-x-auto rounded-xl min-h-[600px] flex flex-col justify-between"
          style={{ backgroundColor: colors.card }}
        >
          <table className="w-full text-left">
            <thead
              className="sticky top-0 z-10"
              style={{ backgroundColor: colors.cardSoft }}
            >
              <tr className="text-sm">
                <th className="p-4">SR.NO.</th>
                <th className="p-4">Icon</th>
                <th className="p-4">Name</th>
                {/* <th className="p-4">Category</th> */}
                <th className="p-4 hidden sm:table-cell">Type</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {dishes.map((dish, index) => {
                //       const categoryName =
                // typeof dish.categoryId === "object"
                //   ? dish.categoryId.name
                //   : categories.find((c) => c._id === dish.categoryId)?.name || "-";

                return (
                  <tr
                    key={dish._id}
                    className="border-t"
                    style={{ borderColor: colors.neutral[300] }}
                  >
                    <td className="p-4 font-medium text-gray-500">
                      {(currentPage - 1) * 10 + index + 1}
                    </td>
                    {/* IMAGE */}
                    <td className="p-4">
                      <img
                        src={dish.image || defaultImage}
                        alt={dish.name}
                        className="w-12 h-12 rounded-full object-cover border border-gray-300 shadow-sm"
                        loading="lazy"
                      />
                    </td>

                    {/* NAME */}
                    <td className="p-4 font-medium">{dish.name}</td>

                    {/* CATEGORY */}
                    {/* <td className="p-4">
                      {dish.categoryId && typeof dish.categoryId === "object"
                        ? dish.categoryId.name
                        : categories.find((c) => c._id === dish.categoryId)
                            ?.name || "-"}
                    </td> */}

                    {/* FOOD TYPE */}
                    <td className="p-4 hidden sm:table-cell">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-4 h-4 border-2 flex items-center justify-center ${
                            dish.isVeg ? "border-green-600" : "border-red-600"
                          }`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full ${
                              dish.isVeg ? "bg-green-600" : "bg-red-600"
                            }`}
                          />
                        </div>
                        <span className="text-sm">
                          {dish.isVeg ? "Veg" : "Non-Veg"}
                        </span>
                      </div>
                    </td>

                    {/* PRICE */}
                    <td
                      className="p-4 text font-semibold"
                      style={{ color: colors.primary }}
                    >
                      ₹{dish.price}
                    </td>

                    {/* STATUS TOGGLE */}
                    <td className="p-4">
                      <div
                        onClick={() => toggleAvailability(dish._id)}
                        className="w-11 h-5 flex items-center rounded-full p-1 cursor-pointer transition-all duration-300"
                        style={{
                          backgroundColor: dish.isAvailable
                            ? colors.primary
                            : colors.neutral[400],
                        }}
                      >
                        <div
                          className="bg-white w-3 h-3 rounded-full shadow-md transition-all duration-300"
                          style={{
                            transform: dish.isAvailable
                              ? "translateX(24px)"
                              : "translateX(0px)",
                          }}
                        />
                      </div>
                    </td>

                    {/* ACTIONS */}
                    <td className="p-4">
  <div className="flex gap-3 justify-center">
    {/* Edit Button with Tooltip */}
    <div className="relative group">
      <button
        onClick={() => {
          const dishToEdit = dishes.find(
            (d) => d._id === dish._id,
          );
          if (!dishToEdit) return;

          setNewDish({
            name: dishToEdit.name,
            description: dishToEdit.description,
            price: dishToEdit.price,
            categoryId:
              typeof dishToEdit.categoryId === "object"
                ? dishToEdit.categoryId._id
                : dishToEdit.categoryId || "",
            image: null, // 🔥 important
            video: null, // 🔥 important
            isVeg: dishToEdit.isVeg,
          });

          setEditingDishId(dishToEdit._id);
          setIsModalOpen(true);
        }}
        className="h-8 w-8 flex items-center justify-center rounded-3xl"
        style={{
          backgroundColor: colors.primary,
          color: colors.white,
        }}
      >
        <FiEdit2 size={16} />
      </button>
      <span
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-xs px-2 py-1 rounded-3xl opacity-0 group-hover:opacity-100 transition whitespace-nowrap"
        style={{
          backgroundColor: colors.textLabel,
          color: colors.white,
        }}
      >
        Edit
      </span>
    </div>

    {/* Delete Button with Tooltip */}
    <div className="relative group">
      <button
        onClick={() => setDeleteDish(dish)}
        className="h-8 w-8 flex items-center justify-center rounded-3xl"
        style={{
          backgroundColor: colors.danger,
          color: colors.white,
        }}
      >
        <FiTrash2 size={16} />
      </button>
      <span
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-xs px-2 py-1 rounded-3xl opacity-0 group-hover:opacity-100 transition whitespace-nowrap"
        style={{
          backgroundColor: colors.textLabel,
          color: colors.white,
        }}
      >
        Delete
      </span>
    </div>
  </div>
</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {dishes.length === 0 && (
            <div
              className="mt-10 text-center py-10 rounded-xl"
              style={{
                backgroundColor: colors.cardSoft,
                color: colors.textMuted,
              }}
            >
              No dishes found.
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-6">
            {/* Previous */}
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="px-3 py-1 rounded border"
              style={{
                borderColor: colors.neutral[400],
                opacity: currentPage === 1 ? 0.5 : 1,
              }}
            >
              Prev
            </button>

            {/* Page Numbers */}
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className="px-3 py-1 rounded"
                style={{
                  backgroundColor:
                    currentPage === i + 1 ? colors.primary : colors.cardSoft,
                  color:
                    currentPage === i + 1 ? colors.white : colors.textPrimary,
                }}
              >
                {i + 1}
              </button>
            ))}

            {/* Next */}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-3 py-1 rounded border"
              style={{
                borderColor: colors.neutral[400],
                opacity: currentPage === totalPages ? 0.5 : 1,
              }}
            >
              Next
            </button>
          </div>
        )}

        {/* {filteredDishes.length === 0 && (
          <div
            className="mt-10 text-center py-10 rounded-xl"
            style={{
              backgroundColor: colors.cardSoft,
              color: colors.textMuted,
            }}
          >
            No dishes found.
          </div>
        )} */}

        {isModalOpen && (
          <div className="fixed inset-0 bg-black/40 flex justify-center items-start sm:items-center z-50 overflow-y-auto p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveDish();
              }}
              className="w-full max-w-xl rounded-3xl overflow-hidden my-6 max-h-[90vh] flex flex-col"
              style={{
                backgroundColor: colors.card,
                boxShadow:
                  "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
              }}
            >
              {/* Header */}
              <div
                className="px-6 py-4 border-b flex justify-between items-center"
                style={{ borderColor: colors.neutral[200] }}
              >
                <h2
                  className="text-xl font-bold"
                  style={{ color: colors.textPrimary }}
                >
                  {editingDishId ? "Update Dish" : "Add New Dish"}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {/* Dish Name */}
                <div className="space-y-1.5">
                  <label
                    className="block text-sm font-medium"
                    style={{ color: colors.textSecondary }}
                  >
                    Dish Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Cheese Pizza"
                    value={newDish.name}
                    onChange={(e) =>
                      setNewDish({ ...newDish, name: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2 transition"
                    style={{
                      backgroundColor: colors.white,
                      color: colors.textPrimary,
                      borderColor: colors.neutral[300],
                    }}
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label
                    className="block text-sm font-medium"
                    style={{ color: colors.textSecondary }}
                  >
                    Description
                  </label>
                  <textarea
                    placeholder="Describe your dish..."
                    value={newDish.description}
                    onChange={(e) =>
                      setNewDish({ ...newDish, description: e.target.value })
                    }
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2 transition resize-none"
                    style={{
                      backgroundColor: colors.white,
                      color: colors.textPrimary,
                      borderColor: colors.neutral[300],
                    }}
                  />
                </div>

                {/* Price and Category Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      className="block text-sm font-medium"
                      style={{ color: colors.textSecondary }}
                    >
                      Price <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-gray-500">
                        ₹
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="0"
                        value={newDish.price}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "");
                          setNewDish({
                            ...newDish,
                            price: value === "" ? "" : Number(value),
                          });
                        }}
                        className="w-full pl-8 pr-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2 transition"
                        style={{
                          backgroundColor: colors.white,
                          color: colors.textPrimary,
                          borderColor: colors.neutral[300],
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      className="block text-sm font-medium"
                      style={{ color: colors.textSecondary }}
                    >
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={newDish.categoryId}
                      onChange={(e) =>
                        setNewDish({ ...newDish, categoryId: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2 transition"
                      style={{
                        backgroundColor: colors.white,
                        color: colors.textPrimary,
                        borderColor: colors.neutral[300],
                      }}
                    >
                      <option value="">Select a category</option>
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Food Type */}
                <div className="space-y-2">
                  <label
                    className="block text-sm font-medium"
                    style={{ color: colors.textSecondary }}
                  >
                    Food Type <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-6">
                    <label
                      className={`flex items-center gap-2 cursor-pointer px-3 py-1 rounded-lg border ${
                        newDish.isVeg === true
                          ? "border-green-600 bg-green-50"
                          : "border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="foodType"
                        checked={newDish.isVeg === true}
                        onChange={() => setNewDish({ ...newDish, isVeg: true })}
                        className="w-4 h-4"
                      />
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-green-600 rounded-full"></span>
                        Veg
                      </span>
                    </label>
                    <label
                      className={`flex items-center gap-2 cursor-pointer px-3 py-1 rounded-lg border ${
                        newDish.isVeg === false
                          ? "border-red-600 bg-red-50"
                          : "border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="foodType"
                        checked={newDish.isVeg === false}
                        onChange={() =>
                          setNewDish({ ...newDish, isVeg: false })
                        }
                        className="w-4 h-4"
                      />
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-red-600 rounded-full"></span>
                        Non-Veg
                      </span>
                    </label>
                  </div>
                </div>

                {/* Image Upload */}
                <div className="space-y-2">
                  <label
                    className="block text-sm font-medium"
                    style={{ color: colors.textSecondary }}
                  >
                    Dish Image
                  </label>
                  <div
                    className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50 transition group"
                    style={{ borderColor: colors.neutral[300] }}
                    onClick={() =>
                      document.getElementById("dishImageInput")?.click()
                    }
                  >
                    {newDish.image ? (
                      <div className="relative">
                        <img
                          src={previewImage || ""}
                          alt="preview"
                          className="max-h-40 mx-auto rounded-lg object-cover"
                        />
                        <p className="mt-2 text-sm text-gray-500">
                          Click to change image
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-center mb-2">
                          <svg
                            className="w-10 h-10 text-gray-400 group-hover:text-gray-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                        <p
                          className="text-sm"
                          style={{ color: colors.textSecondary }}
                        >
                          Click to upload image
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          PNG, JPG up to 3MB
                        </p>
                      </>
                    )}
                    <input
                      id="dishImageInput"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        if (file.size > 3 * 1024 * 1024) {
                          toast.error("Image must be under 3MB");
                          setNewDish((prev) => ({ ...prev, image: null }));
                          setPreviewImage(null);
                          e.target.value = "";
                          return;
                        }

                        handleImageUpload(file);
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* 3D/Video Upload */}
                <div className="space-y-2">
                  <label
                    className="block text-sm font-medium"
                    style={{ color: colors.textSecondary }}
                  >
                    3D Model or Video
                  </label>
                  <div
                    className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50 transition group"
                    style={{ borderColor: colors.neutral[300] }}
                    onClick={() =>
                      document.getElementById("dishVideoInput")?.click()
                    }
                  >
                    {newDish.video ? (
                      <div>
                        {newDish.video.name.endsWith(".glb") ? (
                          <div className="flex items-center justify-center gap-2">
                            <svg
                              className="w-8 h-8 text-blue-500"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                              />
                            </svg>
                            <span className="text-sm truncate max-w-[200px]">
                              {newDish.video.name}
                            </span>
                          </div>
                        ) : (
                          <video
                            src={previewVideo || ""}
                            controls
                            className="max-h-40 mx-auto rounded-lg"
                          />
                        )}
                        <p className="mt-2 text-sm text-gray-500">
                          Click to change file
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-center mb-2">
                          <svg
                            className="w-10 h-10 text-gray-400 group-hover:text-gray-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                        <p
                          className="text-sm"
                          style={{ color: colors.textSecondary }}
                        >
                          Click to upload 3D model or video
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          GLB up to 40MB | Video up to 5MB
                        </p>
                      </>
                    )}
                    <input
                      id="dishVideoInput"
                      type="file"
                      accept="video/mp4,.glb,model/gltf-binary"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        if (file.size === 0) {
                          toast.error("File is empty");
                          e.target.value = "";
                          return;
                        }

                        if (
                          file.type.startsWith("video/") &&
                          file.size > 5 * 1024 * 1024
                        ) {
                          toast.error("Video must be under 5MB");
                          e.target.value = "";
                          return;
                        }

                        if (
                          file.name.endsWith(".glb") &&
                          file.size > 40 * 1024 * 1024
                        ) {
                          toast.error("3D model must be under 40MB");
                          e.target.value = "";
                          return;
                        }

                        handleVideoUpload(file);
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </div>
                </div>
                {isUploadingModel && (
                  <div className="px-6 pb-4">
                    <p className="text-sm font-medium mb-2">
                      Uploading 3D Model... {uploadProgress}%
                    </p>

                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-green-500 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {uploadFinished && (
                  <div className="px-6 pb-3 text-green-600 font-medium">
                    Upload complete ✅
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div
                className="px-6 py-4 border-t flex justify-end gap-3"
                style={{ borderColor: colors.neutral[200] }}
              >
                <Button
                  type="button"
                  variant="secondary"
                  // onClick={() => setIsModalOpen(false)}
                  onClick={() => {
                    setIsModalOpen(false);
                    setUploadProgress(0);
                    setIsUploadingModel(false);
                  }}
                  className="px-5 py-2 rounded-lg"
                  style={{
                    backgroundColor: colors.white,
                    color: colors.textSecondary,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting || isUploadingModel}
                  className="px-5 py-2 rounded-lg"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Uploading...
                    </span>
                  ) : editingDishId ? (
                    "Update Dish"
                  ) : (
                    "Save Dish"
                  )}
                </Button>
              </div>
            </form>
          </div>
        )}

        {isCategoryModalOpen && (
          <div className="fixed inset-0 bg-black/30 flex justify-center items-center z-50">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAddCategory();
              }}
              className="w-full max-w-md mx-4 sm:mx-auto rounded-xl p-6"
              style={{
                backgroundColor: colors.card,
                boxShadow: colors.shadow,
              }}
            >
              <h2
                className="text-xl font-semibold mb-6"
                style={{ color: colors.textPrimary }}
              >
                Add Category
              </h2>

              <input
                type="text"
                placeholder="Category Name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border"
                style={{
                  backgroundColor: colors.white,
                  color: colors.textPrimary,
                  borderColor: colors.border,
                }}
              />

              {categoryError && (
                <p className="text-sm mt-2" style={{ color: colors.danger }}>
                  {categoryError}
                </p>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-6">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-3xl"
                  style={{
                    backgroundColor: colors.white,
                    color: colors.textSecondary,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  className="px-4 py-2 rounded-3xl"
                >
                  Save Category
                </Button>
              </div>
            </form>
          </div>
        )}

        {deleteDish && (
          <div className="fixed inset-0 bg-black/30 flex  justify-center items-center z-50">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleDeleteDish();
              }}
              className="w-full max-w-sm mx-4 rounded-3xl p-6"
              style={{
                backgroundColor: colors.card,
                boxShadow: colors.shadow,
              }}
            >
              <h3
                className="text-lg font-semibold mb-4"
                style={{ color: colors.textPrimary }}
              >
                Confirm Delete
              </h3>

              <p className="mb-6">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-red-600">
                  {deleteDish?.name}
                </span>
                ?
              </p>

              <div className="flex justify-between items-center mt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setDeleteDish(null)}
                  className="px-5 py-2 rounded-3xl"
                  style={{
                    backgroundColor: colors.white,
                    color: colors.textSecondary,
                    border: `1px solid ${colors.neutral[500]}`,
                  }}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="danger"
                  className="px-5 py-2 rounded-3xl"
                >
                  Delete
                </Button>
              </div>
            </form>
          </div>
        )}

        {deleteId && (
          <div className="fixed inset-0 bg-black/30 flex justify-center items-center z-50">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleDeleteCategory();
              }}
              className="w-full max-w-sm mx-4 rounded-3xl p-6"
              style={{
                backgroundColor: colors.card,
                boxShadow: colors.shadow,
              }}
            >
              <h3
                className="text-lg font-semibold mb-4"
                style={{ color: colors.textPrimary }}
              >
                Confirm Delete
              </h3>

              <p className="mb-6" style={{ color: colors.textSecondary }}>
                Are you sure you want to delete this category?
              </p>

              <div className="flex justify-between items-center mt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setDeleteId(null)}
                  className="px-5 py-2 rounded-3xl"
                  style={{
                    backgroundColor: colors.white,
                    color: colors.textSecondary,
                    border: `1px solid ${colors.neutral[500]}`,
                  }}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="danger"
                  className="px-5 py-2 rounded-3xl"
                >
                  Delete
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </>
  );
};

export default MenuManagement;
