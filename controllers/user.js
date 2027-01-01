const User = require("../models/user");

module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.signup = async (req, res, next) => {
    try {
        let { username, email, password } = req.body;
        if (typeof username !== 'string' || !/^[a-zA-Z0-9_.-]{3,40}$/.test(username) ||
            typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            typeof password !== 'string' || password.length < 8 || password.length > 128) {
            req.flash('error','Use a 3–40 character username, a valid email and 8–128 character password.');
            return res.redirect('/signup');
        }

        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password);


        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }

            req.flash("success", "Welcome to Wanderlust!");
            res.redirect("/listings");
        });

    } catch (e) {

        req.flash("error", "Signup failed. Check your details or choose another username.");
        res.redirect("/signup");
    }
};

module.exports.renderLoginForm = (req,res) => {
    res.render("users/login.ejs");
};

module.exports.login = async(req,res) => {
   req.flash( "success","Welcome back to Wanderlust!");
   let redirectUrl = res.locals.redirectUrl || "/listings";
   res.redirect(redirectUrl);
};

module.exports.logout = (req,res,next) => {
  req.logOut((err) => {
   if(err){
    return next(err);
   }
   req.flash("success", "you are logged out! ");
   res.redirect("/listings");
  })
};

