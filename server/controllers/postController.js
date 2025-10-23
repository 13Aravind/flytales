import asyncHandler from 'express-async-handler';
import Post from '../models/postModel.js';
import User from '../models/userModel.js';

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
export const createPost = asyncHandler(async (req, res) => {
  const { title, content, coverImage, images, location, tags } = req.body;

  const post = await Post.create({
    user: req.user._id,
    title,
    content,
    coverImage,
    images: images || [coverImage], // Use images array or fallback to coverImage
    location,
    tags: tags || [],
  });

  if (post) {
    res.status(201).json(post);
  } else {
    res.status(400);
    throw new Error('Invalid post data');
  }
});

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
export const getPosts = asyncHandler(async (req, res) => {
  const pageSize = 10;
  const page = Number(req.query.pageNumber) || 1;
  const keyword = req.query.keyword
    ? {
        $or: [
          { title: { $regex: req.query.keyword, $options: 'i' } },
          { content: { $regex: req.query.keyword, $options: 'i' } },
          { location: { $regex: req.query.keyword, $options: 'i' } },
          { tags: { $in: [new RegExp(req.query.keyword, 'i')] } },
        ],
      }
    : {};

  const count = await Post.countDocuments({ ...keyword });
  const posts = await Post.find({ ...keyword })
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.json({
    posts,
    page,
    pages: Math.ceil(count / pageSize),
    total: count,
  });
});

// @desc    Get post by ID
// @route   GET /api/posts/:id
// @access  Public
export const getPostById = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id)
    .populate('user', 'name bio location')
    .populate('comments.user', 'name');

  if (post) {
    res.json(post);
  } else {
    res.status(404);
    throw new Error('Post not found');
  }
});

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private
export const updatePost = asyncHandler(async (req, res) => {
  const { title, content, coverImage, images, location, tags } = req.body;

  const post = await Post.findById(req.params.id);

  if (post) {
    if (post.user.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('Not authorized to update this post');
    }

    post.title = title || post.title;
    post.content = content || post.content;
    post.coverImage = coverImage || post.coverImage;
    post.images = images || post.images;
    post.location = location || post.location;
    post.tags = tags || post.tags;

    const updatedPost = await post.save();
    res.json(updatedPost);
  } else {
    res.status(404);
    throw new Error('Post not found');
  }
});

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private
export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (post) {
    if (post.user.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('Not authorized to delete this post');
    }

    await post.deleteOne();
    res.json({ message: 'Post removed' });
  } else {
    res.status(404);
    throw new Error('Post not found');
  }
});

// @desc    Like a post
// @route   PUT /api/posts/:id/like
// @access  Private
export const likePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (post) {
    const alreadyLiked = post.likes.includes(req.user._id);

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (like) => like.toString() !== req.user._id.toString()
      );
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json({ likes: post.likes });
  } else {
    res.status(404);
    throw new Error('Post not found');
  }
});

// @desc    Save/Unsave a post
// @route   PUT /api/posts/:id/save
// @access  Private
export const savePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  const user = await User.findById(req.user._id);

  if (post && user) {
    const alreadySaved = user.savedPosts && user.savedPosts.includes(req.params.id);

    if (alreadySaved) {
      user.savedPosts = user.savedPosts.filter(
        (savedPost) => savedPost.toString() !== req.params.id
      );
    } else {
      if (!user.savedPosts) {
        user.savedPosts = [];
      }
      user.savedPosts.push(req.params.id);
    }

    await user.save();
    res.json({ saved: !alreadySaved, savedPosts: user.savedPosts });
  } else {
    res.status(404);
    throw new Error('Post not found');
  }
});

// @desc    Comment on a post
// @route   POST /api/posts/:id/comments
// @access  Private
export const commentOnPost = asyncHandler(async (req, res) => {
  const { text } = req.body;

  const post = await Post.findById(req.params.id);

  if (post) {
    const comment = {
      user: req.user._id,
      text,
    };

    post.comments.push(comment);
    await post.save();

    // Populate the newly added comment with user data
    const updatedPost = await Post.findById(req.params.id)
      .populate('comments.user', 'name');

    res.status(201).json({ comments: updatedPost.comments });
  } else {
    res.status(404);
    throw new Error('Post not found');
  }
});

// @desc    Get user posts
// @route   GET /api/posts/user/:userId
// @access  Public
export const getUserPosts = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const posts = await Post.find({ user: req.params.userId })
    .populate('user', 'name')
    .sort({ createdAt: -1 });

  res.json(posts);
});

// @desc    Get saved posts
// @route   GET /api/posts/saved
// @access  Private
export const getSavedPosts = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'savedPosts',
    populate: {
      path: 'user',
      select: 'name'
    }
  });

  if (user && user.savedPosts) {
    res.json(user.savedPosts);
  } else {
    res.json([]);
  }
});

// @desc    Get liked posts by user
// @route   GET /api/posts/liked/:userId
// @access  Public
export const getLikedPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find({ likes: req.params.userId })
    .populate('user', 'name')
    .sort({ createdAt: -1 });

  res.json(posts);
});