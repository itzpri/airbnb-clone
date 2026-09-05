const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const axios = require("axios");


module.exports.index = async  (req,res) =>{
    const allListings = await Listing.find({});
    res.render("./listings/index.ejs",{allListings});
}

module.exports.renderNewForm =  (req,res) =>{
    // console.log(req.user);
    // if(!req.isAuthenticated()){
    //     req.flash("error","you must be logged in to create listing!");
    //     return req.redirect("/login");
    // }
    res.render("./listings/new.ejs");
}

 module.exports.showListing  =async  (req,res) =>{
    let {id} = req.params;
    const listing = await Listing.findById(id)
    .populate({path:"reviews",
     populate: { path: "author",   
     },
    })
    .populate("owner");
    if(!listing){
        req.flash("error","Listing you requested for does not exist!");
        res.redirect("/listings");
    }
    console.log(listing);
    res.render("./listings/show.ejs",{listing});
}



module.exports.createListing = async (req, res, next) => {

  const location = req.body.listing.location;

  // 🔹 OpenStreetMap Geocoding
  const response = await axios.get(
     "https://nominatim.openstreetmap.org/search",
  {
    params: {
      format: "json",
      q: location
    },
    headers: {
      "User-Agent": "wanderlust-app"
    }
  }
  );

  if (!response.data.length) {
    req.flash("error", "Location not found");
    return res.redirect("/listings/new");
  }

  const lat = response.data[0].lat;
  const lon = response.data[0].lon;

  let url = req.file.path;
  let filename = req.file.filename;

  const newListing = new Listing(req.body.listing);

  newListing.owner = req.user._id;
  newListing.image = { url, filename };

  // 🔹 IMPORTANT PART (Mapbox wali jagah ye aayega)
  newListing.geometry = {
    type: "Point",
    coordinates: [lon, lat],  // longitude pehle
  };

  await newListing.save();

  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};
 

module.exports.renderEditForm = async  (req,res) =>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing you requested for does not exist!");
        res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl.replace("/upload","/upload/h_300,w_250")
    res.render("listings/edit.ejs",{listing});
}

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;

    const location = req.body.listing.location;

    // Location ko coordinates mein convert karna
    const response = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
            params: {
                format: "json",
                q: location
            },
            headers: {
                "User-Agent": "wanderlust-app"
            }
        }
    );

    // Agar location nahi mili
    if (!response.data.length) {
        req.flash("error", "Location not found");
        return res.redirect(`/listings/${id}/edit`);
    }

    const lat = response.data[0].lat;
    const lon = response.data[0].lon;

    // Listing update
    let listing = await Listing.findByIdAndUpdate(
        id,
        { ...req.body.listing },
        { new: true }
    );

    // NEW location ki geometry update
    listing.geometry = {
        type: "Point",
        coordinates: [lon, lat]
    };

    // Agar new image upload hui hai
    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;

        listing.image = {
            url,
            filename
        };
    }

    await listing.save();

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async  (req,res) =>{
    let {id} = req.params;
    const deleteListing = await Listing.findByIdAndDelete(id);
    req.flash("success","Listing Deleted!");
    res.redirect("/listings");
}